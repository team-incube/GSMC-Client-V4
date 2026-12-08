import type { CertificationCategoryCode } from "@repo/lib";

// 총점 또는 화면 항목(영역) 기준
export type RankingCriterion = "TOTAL" | CertificationCategoryCode;

export type RankingParams = {
  grade: number;
  // null이면 학년 전체
  classNumber: number | null;
  criterion: RankingCriterion;
};

// 서버가 정렬하고 순위를 매겨 준 한 줄. 받은 순서 그대로 보여 준다.
export type RankingEntry = {
  rank: number;
  memberId: string;
  name: string;
  grade: number;
  classNumber: number;
  number: number;
  score: number;
};
