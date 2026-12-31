import { type AwardCompetitionType, CERTIFICATION_CATEGORIES, getCategoryName, graphqlRequest } from "@repo/lib";
import type { ScoreStatus } from "@/shared/config";
import type { RejectionCase, RejectionCaseDetail } from "../model/types";

// 서버가 허용하는 페이지당 최대 결과 수
const PAGE_SIZE = 100;

const SCORE_REJECTIONS = `
  query($input: SearchScoreRejectionInput!) {
    scoreRejections(input: $input) {
      items { rejectionId categoryType categoryKoreanName activityName rejectionReason rejectedAt }
      totalPages
    }
  }
`;

// 학생 이름과 파일 이름은 받지 않는다. 다만 uri 주소에는 학생이 올린 원본 파일 이름이 들어 있다.
const SCORE_REJECTION = `
  query($rejectionId: ID!) {
    scoreRejection(rejectionId: $rejectionId) {
      categoryType
      activityName
      rejectionReason
      rejectedAt
      snapshot { scoreValue submittedCategoryType activityDate competitionType evidenceTitle evidenceContent }
      files { fileId documentType file { uri } }
      currentScore { scoreStatus }
    }
  }
`;

type ScoreRejectionDto = {
  rejectionId: string;
  categoryType: string;
  categoryKoreanName: string;
  activityName: string | null;
  rejectionReason: string;
  rejectedAt: string;
};

type ScoreRejectionsResponse = { scoreRejections: { items: ScoreRejectionDto[]; totalPages: number } };

type ScoreRejectionResponse = {
  scoreRejection: {
    categoryType: string;
    activityName: string | null;
    rejectionReason: string;
    rejectedAt: string;
    // 제출 내용을 보존하기 전의 사례는 null
    snapshot: {
      scoreValue: number | null;
      submittedCategoryType: string | null;
      activityDate: string | null;
      competitionType: AwardCompetitionType | null;
      evidenceTitle: string | null;
      evidenceContent: string | null;
    } | null;
    files: { fileId: string; documentType: string | null; file: { uri: string } | null }[];
    currentScore: { scoreStatus: ScoreStatus } | null;
  };
};

const toCategoryCode = (categoryType: string) =>
  CERTIFICATION_CATEGORIES.find((category) => category.apiTypes.includes(categoryType))?.code ?? null;

async function fetchPage(year: number, page: number) {
  const { scoreRejections } = await graphqlRequest<ScoreRejectionsResponse>(SCORE_REJECTIONS, {
    input: { year, limit: PAGE_SIZE, page },
  });
  return scoreRejections;
}

// 연도의 반려 사례를 최근 반려순으로 모두 받는다. 영역은 서버 CategoryType이 화면 항목보다 잘게 나뉘어 화면에서 거른다.
export async function fetchRejectionCases(year: number): Promise<RejectionCase[]> {
  const first = await fetchPage(year, 0);
  const restPages = Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, i) => i + 1);
  const rest = await Promise.all(restPages.map((page) => fetchPage(year, page)));

  const items = [first, ...rest].flatMap((result) => result.items);
  // 페이지를 받는 사이 목록이 바뀌면 경계의 사례가 두 페이지에 겹칠 수 있어 식별자로 거른다.
  return [...new Map(items.map((item) => [item.rejectionId, item])).values()].map((item) => {
    const category = toCategoryCode(item.categoryType);
    return {
      id: item.rejectionId,
      category,
      categoryName: category ? getCategoryName(category) : item.categoryKoreanName,
      activityName: item.activityName,
      reason: item.rejectionReason,
      rejectedAt: item.rejectedAt,
    };
  });
}

export async function fetchRejectionCaseDetail(rejectionId: string): Promise<RejectionCaseDetail> {
  const { scoreRejection } = await graphqlRequest<ScoreRejectionResponse>(SCORE_REJECTION, { rejectionId });
  const { snapshot, categoryType } = scoreRejection;
  return {
    reason: scoreRejection.rejectionReason,
    rejectedAt: scoreRejection.rejectedAt,
    currentStatus: scoreRejection.currentScore?.scoreStatus ?? null,
    submission: snapshot && {
      categoryCode: toCategoryCode(categoryType),
      examType: snapshot.submittedCategoryType ?? categoryType,
      activityName: scoreRejection.activityName,
      scoreValue: snapshot.scoreValue,
      activityDate: snapshot.activityDate,
      competitionType: snapshot.competitionType,
      evidence:
        snapshot.evidenceTitle || snapshot.evidenceContent
          ? { title: snapshot.evidenceTitle ?? "", content: snapshot.evidenceContent ?? "" }
          : null,
      files: scoreRejection.files.map(({ fileId, documentType, file }) => ({
        id: fileId,
        documentType: documentType ?? "증빙서류",
        uri: file?.uri ?? null,
      })),
    },
  };
}
