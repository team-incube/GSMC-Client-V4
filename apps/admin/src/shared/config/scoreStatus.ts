// SUPERSEDED: 같은 항목의 새 신청이 승인되어 점수에서 빠진 이전 승인
export type ScoreStatus = "INCOMPLETE" | "PENDING" | "APPROVED" | "REJECTED" | "SUPERSEDED";

export const SCORE_STATUS_LABEL: Record<ScoreStatus, string> = {
  INCOMPLETE: "미제출",
  PENDING: "미분류",
  APPROVED: "승인됨",
  REJECTED: "반려됨",
  SUPERSEDED: "이전 승인",
};

export const SCORE_STATUS_CLASS: Record<ScoreStatus, string> = {
  INCOMPLETE: "text-soft",
  PENDING: "text-caution",
  APPROVED: "text-brand",
  REJECTED: "text-danger",
  SUPERSEDED: "text-soft",
};
