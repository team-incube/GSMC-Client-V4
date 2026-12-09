import type { CertificationCategoryCode } from "@repo/lib";

export type EvidenceDocumentFilter = {
  // null이면 전체
  grade: number | null;
  classNumber: number | null;
  categoryCode: CertificationCategoryCode | null;
  documentType: string | null;
  // 1부터 시작
  page: number;
};

// shortcut: 서버 모아보기 응답(GSMC-Server-V4#337)이 정해지기 전의 모양, 응답이 나오면 필드 이름을 맞춘다.
export type EvidenceDocument = {
  fileId: string;
  // 카테고리_서류종류_학번.확장자
  displayName: string;
  uri: string;
  categoryCode: CertificationCategoryCode;
  documentType: string;
  studentName: string;
  // "2105"처럼 학년·반·번호를 붙인 값
  studentNumber: string;
};

export type EvidenceDocumentPage = {
  documents: EvidenceDocument[];
  totalCount: number;
  totalPages: number;
};
