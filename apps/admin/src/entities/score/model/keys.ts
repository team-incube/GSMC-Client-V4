import type { ReviewedScoreConditions, ReviewedScoreFilter, SubmissionSearch } from "./types";

export const scoreKeys = {
  all: ["scores"] as const,
  pending: (filter: { grade: number | null; classNumber: number | null }) =>
    [...scoreKeys.all, "pending", filter] as const,
  reviewed: (filter: ReviewedScoreFilter) => [...scoreKeys.all, "reviewed", filter] as const,
  recent: (conditions: ReviewedScoreConditions) => [...scoreKeys.all, "recent", conditions] as const,
  submissionMatches: (search: SubmissionSearch) => [...scoreKeys.all, "submission-matches", search] as const,
};
