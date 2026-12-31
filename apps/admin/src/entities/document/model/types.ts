import type { CertificationCategoryCode } from "@repo/lib";

export type DocumentScoreStatus = "INCOMPLETE" | "PENDING" | "APPROVED" | "REJECTED" | "SUPERSEDED";

export type EvidenceDocumentFilter = {
  // null이면 전체
  grade: number | null;
  classNumber: number | null;
  categoryCode: CertificationCategoryCode | null;
  documentType: string | null;
  scoreStatus: DocumentScoreStatus | null;
  // 1부터 시작
  page: number;
};

export type EvidenceDocumentConditions = Omit<EvidenceDocumentFilter, "page">;

export type EvidenceDocument = {
  fileId: string;
  // 카테고리_서류종류_학번.확장자
  displayName: string;
  // 표시용 파일 이름으로 내려받는 presigned URL
  downloadUri: string;
  categoryName: string;
  documentType: string;
  scoreStatus: DocumentScoreStatus;
  studentName: string;
  // "2105"처럼 학년·반·번호를 붙인 값
  studentNumber: string;
};

export type EvidenceDocumentPage = {
  documents: EvidenceDocument[];
  totalCount: number;
  totalPages: number;
};
