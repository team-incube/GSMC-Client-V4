import type { ReviewedScoreItemDto } from "../api/types";

// 서버의 updatedAt은 초 단위로 저장되어 reviewedAt보다 최대 1초 이르게 보일 수 있다.
const UPDATED_AT_PRECISION_MS = 1000;

const reviewedTime = (item: ReviewedScoreItemDto) => Date.parse(item.score.reviewedAt ?? "");

// 심사 시각이 기록되지 않은 과거 심사는 순서를 알 수 없어 뺀다.
export function pickRecentReviews(items: ReviewedScoreItemDto[], limit: number) {
  const unique = [...new Map(items.map((item) => [item.score.scoreId, item])).values()];
  return unique
    .filter((item) => item.score.reviewedAt)
    .sort((a, b) => reviewedTime(b) - reviewedTime(a))
    .slice(0, limit);
}

// 심사하면 updatedAt도 바뀌므로 심사 시각은 updatedAt보다 늦을 수 없다. updatedAt 내림차순으로 받은 마지막 건이
// limit번째 심사 시각보다 이르면, 남은 페이지에는 순위에 들 건이 없다.
export function hasAllRecentReviews(items: ReviewedScoreItemDto[], limit: number) {
  const last = items.at(-1);
  const oldestPick = pickRecentReviews(items, limit)[limit - 1];
  return !!last && !!oldestPick && Date.parse(last.score.updatedAt) + UPDATED_AT_PRECISION_MS < reviewedTime(oldestPick);
}
