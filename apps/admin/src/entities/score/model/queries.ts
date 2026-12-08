import { useQuery } from "@tanstack/react-query";
import { fetchPendingScoreItems } from "../api/score";
import { scoreKeys } from "./keys";
import type { PendingScoreFilter } from "../api/types";

// 학생 id -> 가장 최근 심사 신청 시각(ms). 심사 대기가 없는 학생은 들어 있지 않다.
export type PendingRequestTimes = Map<string, number>;

async function fetchPendingRequestTimes(filter: PendingScoreFilter): Promise<PendingRequestTimes> {
  const items = await fetchPendingScoreItems(filter);
  const times: PendingRequestTimes = new Map();
  for (const item of items) {
    // 서버가 생성 시각을 내려주지 않아 최근 수정 시각을 신청 시각으로 쓴다.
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
    queryKey: scoreKeys.pendingRequestTimes(filter),
    queryFn: () => fetchPendingRequestTimes(filter),
    enabled,
  });
}
