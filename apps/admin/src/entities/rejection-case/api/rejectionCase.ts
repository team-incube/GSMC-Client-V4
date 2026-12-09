import { CERTIFICATION_CATEGORIES, graphqlRequest } from "@repo/lib";
import type { RejectionCase } from "../model/types";

// 서버가 허용하는 페이지당 최대 결과 수
const PAGE_SIZE = 100;

const SCORE_REJECTIONS = `
  query($input: SearchScoreRejectionInput!) {
    scoreRejections(input: $input) {
      items { categoryType categoryKoreanName activityName rejectionReason rejectedAt }
      totalPages
    }
  }
`;

type ScoreRejectionDto = {
  categoryType: string;
  categoryKoreanName: string;
  activityName: string | null;
  rejectionReason: string;
  rejectedAt: string;
};

type ScoreRejectionsResponse = { scoreRejections: { items: ScoreRejectionDto[]; totalPages: number } };

async function fetchPage(year: number, page: number) {
  const { scoreRejections } = await graphqlRequest<ScoreRejectionsResponse>(SCORE_REJECTIONS, {
    input: { year, limit: PAGE_SIZE, page },
  });
  return scoreRejections;
}

// 연도의 반려 사례를 최근 반려순으로 모두 받는다. 영역은 서버 CategoryType이 화면 항목보다 잘게 나뉘어 화면에서 거른다.
// shortcut: 응답에 식별자가 없어 페이지 경계의 중복을 거르지 못한다, 서버가 식별자를 내려주면 거른다.
export async function fetchRejectionCases(year: number): Promise<RejectionCase[]> {
  const first = await fetchPage(year, 0);
  const restPages = Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, i) => i + 1);
  const rest = await Promise.all(restPages.map((page) => fetchPage(year, page)));

  return [first, ...rest]
    .flatMap((result) => result.items)
    .flatMap((item, index) => {
      const category = CERTIFICATION_CATEGORIES.find((c) => c.apiTypes.includes(item.categoryType))?.code;
      // shortcut: 화면 항목에 없는 서버 카테고리는 목록에서 뺀다, 서버가 새 카테고리를 추가하면 certification.ts에 함께 추가한다.
      if (!category) return [];
      return {
        id: `${item.rejectedAt}-${index}`,
        category,
        activityName: item.activityName ?? item.categoryKoreanName,
        reason: item.rejectionReason,
        rejectedAt: item.rejectedAt,
      };
    });
}
