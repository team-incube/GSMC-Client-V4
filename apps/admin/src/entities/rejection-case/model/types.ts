import type { CertificationCategoryCode } from "@repo/lib";

export type RejectionCaseParams = {
  year: number;
  // null이면 전체 영역
  category: CertificationCategoryCode | null;
};

// 학생 개인정보(이름, 학번 등)는 받지 않는다.
export type RejectionCase = {
  id: string;
  category: CertificationCategoryCode;
  activityName: string;
  reason: string;
  rejectedAt: string;
};
