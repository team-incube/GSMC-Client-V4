import { graphqlRequest } from "@repo/lib";
import { fetchAllPages } from "@/shared/lib";
import { toReviewedScore } from "../lib/toScore";
import type { ReviewedScoreFilter, ReviewedScorePage, SubmissionSearch } from "../model/types";
import type {
  PendingScoreFilter,
  PendingScoresResponse,
  ReviewedScoresResponse,
  SubmissionMembersResponse,
} from "./types";

// 서버가 허용하는 페이지당 최대 결과 수
const PAGE_SIZE = 100;
const REVIEWED_PAGE_SIZE = 20;

const SCORE_FIELDS = `
  scoreId
  activityName
  scoreValue
  updatedAt
  activityDate
  competitionType
  submittedCategoryType
  dgProjectId
  files { displayName uri }
  evidence { title content files { displayName uri } }
`;

const PENDING_SCORES = `
  query($input: SearchPendingScoreInput!) {
    pendingScores(input: $input) {
      items {
        categoryType
        categoryKoreanName
        member { id name grade classNumber number }
        score { ${SCORE_FIELDS} }
      }
      totalPages
    }
  }
`;

const REVIEWED_SCORES = `
  query($input: SearchReviewScoreInput!) {
    reviewScores(input: $input) {
      items {
        categoryType
        categoryKoreanName
        member { id name grade classNumber number }
        score { ${SCORE_FIELDS} scoreStatus rejectionReason }
      }
      totalPages
      totalElements
    }
  }
`;

const SUBMISSION_MEMBERS = `
  query($input: SearchReviewScoreInput!) {
    reviewScores(input: $input) {
      items { member { id } }
      totalPages
    }
  }
`;

const APPROVE_SCORE = `
  mutation($scoreId: ID!) {
    approveScore(scoreId: $scoreId)
  }
`;

const REJECT_SCORE = `
  mutation($scoreId: ID!, $input: RejectScoreInput!) {
    rejectScore(scoreId: $scoreId, input: $input)
  }
`;

async function fetchPendingPage(filter: PendingScoreFilter, page: number) {
  const { pendingScores } = await graphqlRequest<PendingScoresResponse>(PENDING_SCORES, {
    input: {
      grade: filter.grade ?? undefined,
      classNumber: filter.classNumber ?? undefined,
      limit: PAGE_SIZE,
      page,
    },
  });
  return pendingScores;
}

// 페이지를 끝까지 이어 받아 조건에 맞는 심사 대기 점수 전체를 최근 수정순으로 돌려준다.
export async function fetchPendingScoreItems(filter: PendingScoreFilter) {
  const first = await fetchPendingPage(filter, 0);
  const restPages = Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, i) => i + 1);
  const rest = await Promise.all(restPages.map((page) => fetchPendingPage(filter, page)));
  const items = [first, ...rest].flatMap((result) => result.items);
  // 페이지를 받는 사이 목록이 바뀌면 경계의 항목이 두 페이지에 겹칠 수 있어 scoreId로 거른다.
  return [...new Map(items.map((item) => [item.score.scoreId, item])).values()];
}

// 승인·반려된 점수를 최근 변경순으로 한 페이지 조회한다.
export async function fetchReviewedScores(filter: ReviewedScoreFilter): Promise<ReviewedScorePage> {
  const { reviewScores } = await graphqlRequest<ReviewedScoresResponse>(REVIEWED_SCORES, {
    input: {
      // 상태를 비우면 서버가 심사 대기까지 함께 돌려준다.
      statuses: filter.status ? [filter.status] : ["APPROVED", "REJECTED"],
      grade: filter.grade ?? undefined,
      classNumber: filter.classNumber ?? undefined,
      name: filter.name || undefined,
      categoryType: filter.categoryType ?? undefined,
      keyword: filter.keyword || undefined,
      limit: REVIEWED_PAGE_SIZE,
      page: filter.page - 1,
    },
  });
  return {
    scores: reviewScores.items.map(toReviewedScore),
    totalCount: reviewScores.totalElements,
    totalPages: Math.max(1, reviewScores.totalPages),
  };
}

// 제출 내용에 검색어가 들어간 점수가 있는 학생의 id. 심사 상태는 가리지 않는다.
export async function fetchSubmissionMemberIds({ grade, classNumber, keyword }: SubmissionSearch, signal?: AbortSignal) {
  const items = await fetchAllPages(async (page) => {
    const { reviewScores } = await graphqlRequest<SubmissionMembersResponse>(SUBMISSION_MEMBERS, {
      input: {
        grade: grade ?? undefined,
        classNumber: classNumber ?? undefined,
        keyword,
        limit: PAGE_SIZE,
        page,
      },
    });
    return reviewScores;
  }, signal);
  return [...new Set(items.map((item) => item.member.id))];
}

export async function approveScore(scoreId: string) {
  await graphqlRequest(APPROVE_SCORE, { scoreId });
}

export async function rejectScore(scoreId: string, rejectionReason: string) {
  await graphqlRequest(REJECT_SCORE, { scoreId, input: { rejectionReason } });
}
