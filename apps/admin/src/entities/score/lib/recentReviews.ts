import type { ReviewedScoreItemDto } from "../api/types";

// 서버의 updatedAt은 초 단위로 저장되어 reviewedAt보다 최대 1초 이르게 보일 수 있다.
const UPDATED_AT_PRECISION_MS = 1000;

// 서버가 심사 시각을 기록하기 시작한 날. 이보다 먼저 수정된 건에는 심사 시각이 없다.
const REVIEW_TIME_RECORDED_FROM = Date.parse("2026-12-31T00:00:00+09:00");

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
// limit번째 심사 시각이나 기록을 시작한 날보다 이르면, 남은 페이지에는 순위에 들 건이 없다.
export function hasAllRecentReviews(items: ReviewedScoreItemDto[], limit: number) {
  const last = items.at(-1);
  if (!last) return false;
  const lastUpdatedAt = Date.parse(last.score.updatedAt);
  if (lastUpdatedAt < REVIEW_TIME_RECORDED_FROM) return true;
  const oldestPick = pickRecentReviews(items, limit)[limit - 1];
  return !!oldestPick && lastUpdatedAt + UPDATED_AT_PRECISION_MS < reviewedTime(oldestPick);
}
