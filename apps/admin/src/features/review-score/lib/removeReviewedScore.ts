import type { PendingScoreItemDto } from "@/entities/score";

// 심사 대기 목록 캐시(서버 응답 원본 배열)에서 처리한 건을 뺀다.
export const removeReviewedScore = (items: PendingScoreItemDto[] | undefined, scoreId: string) =>
  items?.filter((item) => item.score.scoreId !== scoreId);
