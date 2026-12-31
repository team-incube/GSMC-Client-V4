import type { ReviewedScore, ReviewedScorePage } from "@/entities/score";

export const removeCancelledScore = (scores: ReviewedScore[] | undefined, scoreId: string) =>
  scores?.filter((score) => score.scoreId !== scoreId);

export function removeCancelledFromPage(page: ReviewedScorePage | undefined, scoreId: string) {
  if (!page?.scores.some((score) => score.scoreId === scoreId)) return page;
  return { ...page, scores: page.scores.filter((score) => score.scoreId !== scoreId), totalCount: page.totalCount - 1 };
}
