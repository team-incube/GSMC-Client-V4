import type { AwardCompetitionType } from "@repo/lib";

export type FileDto = { displayName: string; uri: string };

export type PendingScoreDto = {
  scoreId: string;
  activityName: string | null;
  scoreValue: number | null;
  updatedAt: string;
  activityDate: string | null;
  competitionType: AwardCompetitionType | null;
  submittedCategoryType: string | null;
  dgProjectId: string | null;
  version: number;
  files: FileDto[];
  evidence: { title: string; content: string; files: FileDto[] } | null;
};

export type PendingScoreItemDto = {
  categoryType: string;
  categoryKoreanName: string;
  member: { id: string; name: string; grade: number | null; classNumber: number | null; number: number | null };
  score: PendingScoreDto;
};

export type ReviewDecision = "APPROVED" | "REJECTED";

export type ReviewedScoreItemDto = PendingScoreItemDto & {
  score: { scoreStatus: ReviewDecision; rejectionReason: string | null; reviewedAt: string | null };
};

export type ReviewedScoresResponse = {
  reviewScores: { items: ReviewedScoreItemDto[]; totalPages: number; totalElements: number };
};

export type SubmissionMatchesResponse = {
  reviewScores: { items: { score: { scoreId: string }; member: { id: string } }[]; totalPages: number };
};

export type PendingScoreFilter = { grade: number | null; classNumber: number | null };

export type PendingScoresResponse = {
  pendingScores: { items: PendingScoreItemDto[]; totalPages: number };
};
