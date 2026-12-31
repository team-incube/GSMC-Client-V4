import type { ReviewedScoreFilter, SubmissionSearch } from "./types";

export const scoreKeys = {
  all: ["scores"] as const,
  pending: (filter: { grade: number | null; classNumber: number | null }) =>
    [...scoreKeys.all, "pending", filter] as const,
  reviewed: (filter: ReviewedScoreFilter) => [...scoreKeys.all, "reviewed", filter] as const,
  submissionMembers: (search: SubmissionSearch) => [...scoreKeys.all, "submission-members", search] as const,
};
