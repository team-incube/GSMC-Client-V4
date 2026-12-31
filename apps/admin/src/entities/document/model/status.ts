import type { DocumentScoreStatus } from "./types";

export const DOCUMENT_STATUS_LABEL: Record<DocumentScoreStatus, string> = {
  INCOMPLETE: "미제출",
  PENDING: "미분류",
  APPROVED: "승인됨",
  REJECTED: "반려됨",
  SUPERSEDED: "이전 승인",
};
