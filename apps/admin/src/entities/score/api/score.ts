import { graphqlRequest } from "@repo/lib";
import { fetchAllPages } from "@/shared/lib";
import { hasAllRecentReviews, pickRecentReviews } from "../lib/recentReviews";
import { toReviewedScore } from "../lib/toScore";
import type {
  ReviewedScoreConditions,
  ReviewedScoreFilter,
  ReviewedScorePage,
  SubmissionMatch,
  SubmissionSearch,
} from "../model/types";
import type {
  PendingScoreFilter,
  PendingScoresResponse,
  ReviewDecision,
  ReviewedScoresResponse,
  SubmissionMatchesResponse,
} from "./types";

// 서버가 허용하는 페이지당 최대 결과 수
const PAGE_SIZE = 100;
const REVIEWED_PAGE_SIZE = 20;
export const RECENT_REVIEW_LIMIT = 50;

const SCORE_FIELDS = `
  scoreId
  activityName
  scoreValue
  updatedAt
  activityDate
  competitionType
  submittedCategoryType
  dgProjectId
  version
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
        score { ${SCORE_FIELDS} scoreStatus rejectionReason reviewedAt }
      }
      totalPages
      totalElements
    }
  }
`;

const SUBMISSION_MATCHES = `
  query($input: SearchReviewScoreInput!) {
    reviewScores(input: $input) {
      items { score { scoreId } member { id } }
      totalPages
    }
  }
`;

const APPROVE_SCORE = `
  mutation($scoreId: ID!, $input: ApproveScoreInput) {
    approveScore(scoreId: $scoreId, input: $input)
  }
`;

const REJECT_SCORE = `
  mutation($scoreId: ID!, $input: RejectScoreInput!) {
    rejectScore(scoreId: $scoreId, input: $input)
  }
`;

const CANCEL_SCORE_REVIEW = `
  mutation($scoreId: ID!, $input: CancelScoreReviewInput!) {
    cancelScoreReview(scoreId: $scoreId, input: $input)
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

async function fetchReviewedPage(conditions: ReviewedScoreConditions, page: number, limit: number) {
  const { reviewScores } = await graphqlRequest<ReviewedScoresResponse>(REVIEWED_SCORES, {
    input: {
      // 상태를 비우면 서버가 심사 대기까지 함께 돌려준다.
      statuses: conditions.status ? [conditions.status] : ["APPROVED", "REJECTED"],
      grade: conditions.grade ?? undefined,
      classNumber: conditions.classNumber ?? undefined,
      name: conditions.name || undefined,
      categoryType: conditions.categoryType ?? undefined,
      keyword: conditions.keyword || undefined,
      limit,
      page,
    },
  });
  return reviewScores;
}

// 승인·반려된 점수를 최근 변경순으로 한 페이지 조회한다.
export async function fetchReviewedScores({ page, ...conditions }: ReviewedScoreFilter): Promise<ReviewedScorePage> {
  const reviewScores = await fetchReviewedPage(conditions, page - 1, REVIEWED_PAGE_SIZE);
  return {
    scores: reviewScores.items.map(toReviewedScore),
    totalCount: reviewScores.totalElements,
    totalPages: Math.max(1, reviewScores.totalPages),
  };
}

// 최근에 심사한 순서로 RECENT_REVIEW_LIMIT건까지 돌려준다.
// shortcut: 서버 정렬이 최근 수정순뿐이라 순서가 확정될 때까지 이어 받는다, 심사 시각순 정렬이 생기면 한 번만 요청한다.
export async function fetchRecentReviews(conditions: ReviewedScoreConditions, signal?: AbortSignal) {
  const items = await fetchAllPages(
    (page) => fetchReviewedPage(conditions, page, PAGE_SIZE),
    signal,
    (received) => hasAllRecentReviews(received, RECENT_REVIEW_LIMIT),
  );
  return pickRecentReviews(items, RECENT_REVIEW_LIMIT).map(toReviewedScore);
}

// 제출 내용에 검색어가 들어간 점수와 그 학생. 대기·승인·반려를 모두 찾는다.
export async function fetchSubmissionMatches(
  { grade, classNumber, keyword }: SubmissionSearch,
  signal?: AbortSignal,
): Promise<SubmissionMatch[]> {
  const items = await fetchAllPages(async (page) => {
    const { reviewScores } = await graphqlRequest<SubmissionMatchesResponse>(SUBMISSION_MATCHES, {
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
  return items.map(({ score, member }) => ({ scoreId: score.scoreId, memberId: member.id }));
}

type ReviewTarget = { scoreId: string; version: number };

export async function approveScore({ scoreId, version }: ReviewTarget) {
  await graphqlRequest(APPROVE_SCORE, { scoreId, input: { expectedStatus: "PENDING", expectedVersion: version } });
}

export async function rejectScore({ scoreId, version, reason }: ReviewTarget & { reason: string }) {
  await graphqlRequest(REJECT_SCORE, {
    scoreId,
    input: { rejectionReason: reason, expectedStatus: "PENDING", expectedVersion: version },
  });
}

export async function cancelScoreReview({
  scoreId,
  status,
  version,
  reason,
}: ReviewTarget & { status: ReviewDecision; reason: string }) {
  await graphqlRequest(CANCEL_SCORE_REVIEW, {
    scoreId,
    input: { expectedStatus: status, expectedVersion: version, reason },
  });
}
