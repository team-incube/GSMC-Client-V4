import type { CertificationCategory, CertificationSubmission, SubmissionStatus } from "@/entities/certification";

// 서버에서 is_accumulated = false인 세부 카테고리. 승인되지 않은 신청이 있으면 새로 제출해도
// 새 건을 만들지 않고 그 신청을 새 내용으로 덮어쓴다.
const NON_ACCUMULATED_TYPES = [
  "TOPCIT",
  "TOEIC",
  "JPT",
  "JLPT",
  "TOEIC_ACADEMY",
  "READ_A_THON",
  "NCS",
  "NEWRROW_SCHOOL",
  "ACADEMIC_GRADE",
];

const KEPT_STATUSES: SubmissionStatus[] = ["APPROVED", "SUPERSEDED"];

// 다시 제출하면 내용과 증빙 파일이 교체되는 신청
export function getReplaceableSubmissions(category: CertificationCategory): CertificationSubmission[] {
  return category.submissions.filter(
    (submission) => !KEPT_STATUSES.includes(submission.status) && NON_ACCUMULATED_TYPES.includes(submission.categoryType),
  );
}

// 공인점수는 시험 종류마다 따로 저장되어, 같은 종류로 제출할 때만 교체된다.
// 그래서 제출 전 확인 대신 폼에서 고른 종류에 맞춰 알린다.
export function replacesBySubType(category: CertificationCategory) {
  return category.code === "LANGUAGE_SCORE";
}
