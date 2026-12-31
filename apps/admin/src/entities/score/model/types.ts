import type { AwardCompetitionType, CertificationCategoryCode } from "@repo/lib";
import type { FileDto, ReviewDecision } from "../api/types";

export type ScoreStudent = {
  id: string;
  name: string;
  grade: number | null;
  classNumber: number | null;
  number: number | null;
};

export type PendingScore = {
  scoreId: string;
  student: ScoreStudent;
  // 화면 항목 코드. 서버 CategoryType이 화면 항목에 없으면 null.
  categoryCode: CertificationCategoryCode | null;
  categoryName: string;
  // 공인점수처럼 여러 시험을 묶는 항목에서 실제 제출한 시험 (TOEIC, JLPT, ...)
  examType: string;
  activityName: string | null;
  scoreValue: number | null;
  activityDate: string | null;
  competitionType: AwardCompetitionType | null;
  // 최근 수정일. 서버가 생성 시각을 내려주지 않아 대기 탭에서는 제출일로 보여 준다.
  updatedDate: string;
  files: FileDto[];
  // 프로젝트 참여 점수와 연결된 DataGSM 프로젝트. 다른 항목은 null.
  dgProjectId: string | null;
  evidence: { title: string; content: string } | null;
  // 제출·심사 때마다 오르는 값. 심사 요청에 함께 보내 그사이 바뀐 건을 덮어쓰지 않게 한다.
  version: number;
};

export type ReviewedScore = PendingScore & {
  status: ReviewDecision;
  rejectionReason: string | null;
  // 마지막으로 승인·반려한 시각. 서버가 기록하기 전에 심사한 건은 null.
  reviewedAt: string | null;
};

export type ReviewedScoreFilter = {
  // null이면 전체
  status: ReviewDecision | null;
  grade: number | null;
  classNumber: number | null;
  // 서버 CategoryType
  categoryType: string | null;
  name: string;
  // 활동명, 증빙 제목·내용에서 찾는다.
  keyword: string;
  // 1부터 시작
  page: number;
};

export type ReviewedScoreConditions = Omit<ReviewedScoreFilter, "page">;

export type ReviewedScorePage = { scores: ReviewedScore[]; totalCount: number; totalPages: number };

export type SubmissionSearch = { grade: number | null; classNumber: number | null; keyword: string };

export type SubmissionMatch = { scoreId: string; memberId: string };
