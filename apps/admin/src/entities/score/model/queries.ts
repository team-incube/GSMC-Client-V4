import { queryOptions, useQuery } from "@tanstack/react-query";
import { fetchPendingScoreItems, fetchReviewedScores, fetchSubmissionMemberIds } from "../api/score";
import { scoreKeys } from "./keys";
import type { PendingScoreFilter, PendingScoreItemDto } from "../api/types";
import type { ReviewedScoreFilter, SubmissionSearch } from "./types";

// 심사 대기 목록 원본. 화면마다 select로 필요한 모양만 꺼내 써서 요청과 캐시를 공유한다.
export function pendingScoreItemsQueryOptions(filter: PendingScoreFilter) {
  return queryOptions({
    queryKey: scoreKeys.pending(filter),
    queryFn: () => fetchPendingScoreItems(filter),
  });
}

// 학생 id -> 가장 최근 심사 신청 시각(ms). 심사 대기가 없는 학생은 들어 있지 않다.
export type PendingRequestTimes = Map<string, number>;

// TODO(#340): 서버가 신청 시각을 내려주면 그 값으로 바꾼다. updatedAt은 학생이 신청을 고칠 때도 바뀐다.
function toRequestTimes(items: PendingScoreItemDto[]): PendingRequestTimes {
  const times: PendingRequestTimes = new Map();
  for (const item of items) {
    const at = Date.parse(item.score.updatedAt);
    if (Number.isNaN(at)) continue;
    const prev = times.get(item.member.id);
    if (prev == null || at > prev) times.set(item.member.id, at);
  }
  return times;
}

// 신청요청순 정렬에 쓴다. 그 정렬을 고르기 전에는 요청하지 않는다.
export function usePendingRequestTimesQuery(filter: PendingScoreFilter, enabled: boolean) {
  return useQuery({
    ...pendingScoreItemsQueryOptions(filter),
    select: toRequestTimes,
    enabled,
  });
}

export function useReviewedScoresQuery(filter: ReviewedScoreFilter, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryKey: scoreKeys.reviewed(filter),
    queryFn: () => fetchReviewedScores(filter),
    placeholderData: (previous) => previous,
  });
}

const toIdSet = (ids: string[]): ReadonlySet<string> => new Set(ids);

export function useSubmissionMemberIdsQuery(search: SubmissionSearch, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryKey: scoreKeys.submissionMembers(search),
    queryFn: ({ signal }) => fetchSubmissionMemberIds(search, signal),
    select: toIdSet,
    placeholderData: (previous) => previous,
  });
}
