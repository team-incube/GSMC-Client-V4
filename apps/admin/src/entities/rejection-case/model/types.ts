import type { AwardCompetitionType, CertificationCategoryCode } from "@repo/lib";
import type { ScoreStatus } from "@/shared/config";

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

export type RejectionCaseDetail = {
  reason: string;
  rejectedAt: string;
  // 원본 신청의 지금 상태. 신청이 삭제됐으면 null.
  currentStatus: ScoreStatus | null;
  // 반려 당시 제출 내용. 서버가 보존하기 전의 사례는 null.
  submission: {
    categoryCode: CertificationCategoryCode | null;
    examType: string;
    activityName: string | null;
    scoreValue: number | null;
    activityDate: string | null;
    competitionType: AwardCompetitionType | null;
    evidence: { title: string; content: string } | null;
    // 삭제된 파일은 uri가 null
    files: { id: string; documentType: string; uri: string | null }[];
  } | null;
};
