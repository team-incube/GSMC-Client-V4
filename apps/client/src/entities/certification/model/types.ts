import type { AwardCompetitionType, CertificationCategoryCode } from "@repo/lib";

export type { AwardCompetitionType, CertificationCategoryCode };

// SUPERSEDED: 같은 항목의 새 신청이 승인되어 점수에서 빠진 이전 승인
export type SubmissionStatus = "INCOMPLETE" | "PENDING" | "APPROVED" | "REJECTED" | "SUPERSEDED";

export type CertificationSubmission = {
  id: string;
  categoryType: string;
  title: string;
  // 대회 종류·활동 날짜처럼 제목 아래에 함께 보여 줄 부가 정보
  details: string[];
  fileNames: string[];
  // 제출한 날짜(YYYY-MM-DD). 서버에 생성 시각이 없어 마지막으로 수정된 날짜를 쓴다.
  submittedAt?: string;
  // 실제 활동 날짜(YYYY-MM-DD)
  activityDate?: string;
  competitionType?: AwardCompetitionType;
  // 공인점수에서 실제로 제출한 시험 종류(TOEIC·JPT·JLPT)
  examType?: string;
  status: SubmissionStatus;
  score?: number;
  rejectionReason?: string;
};

export type CertificationCategory = {
  code: CertificationCategoryCode;
  name: string;
  score: number;
  // 심사중인 점수까지 승인된다고 가정한 점수
  expectedScore: number;
  maxScore: number;
  submissions: CertificationSubmission[];
};

export type MyCertification = {
  studentName: string;
  totalScore: number;
  // 심사중인 점수까지 승인된다고 가정한 총점
  expectedTotalScore: number;
  maxScore: number;
  categories: CertificationCategory[];
};
