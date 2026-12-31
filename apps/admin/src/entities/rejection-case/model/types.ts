import type { CertificationCategoryCode } from "@repo/lib";

export type RejectionCaseParams = {
  year: number;
  // null이면 전체 영역
  category: CertificationCategoryCode | null;
  keyword: string;
};

// 학생 개인정보(이름, 학번 등)는 받지 않는다.
export type RejectionCase = {
  id: string;
  // 화면 항목에 없는 서버 카테고리는 null. 영역 필터에는 걸리지 않고 "전체"에만 보인다.
  category: CertificationCategoryCode | null;
  categoryName: string;
  // 활동명을 입력하지 않는 카테고리는 null
  activityName: string | null;
  reason: string;
  rejectedAt: string;
};
