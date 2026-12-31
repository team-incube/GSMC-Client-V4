export type ScoreStatus = "INCOMPLETE" | "PENDING" | "APPROVED" | "REJECTED";

export const SCORE_STATUS_LABEL: Record<ScoreStatus, string> = {
  INCOMPLETE: "미제출",
  PENDING: "미분류",
  APPROVED: "승인됨",
  REJECTED: "반려됨",
};

export const SCORE_STATUS_CLASS: Record<ScoreStatus, string> = {
  INCOMPLETE: "text-soft",
  PENDING: "text-caution",
  APPROVED: "text-brand",
  REJECTED: "text-danger",
};
