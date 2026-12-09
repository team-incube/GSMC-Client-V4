import { CERTIFICATION_CATEGORIES, DOCUMENT_TYPE_OPTIONS } from "@repo/lib";
import type { EvidenceDocument, EvidenceDocumentFilter, EvidenceDocumentPage } from "../model/types";

export const DOCUMENT_PAGE_SIZE = 20;

const MOCK_NAMES = ["김민준", "이서연", "박도윤", "최하은", "정시우", "강지아", "윤예준", "임수아"];

// 학년 2 × 반 4 × 학생 8명이 서류 종류가 있는 카테고리마다 첫 번째 서류를 하나씩 낸 목록
const MOCK_DOCUMENTS: EvidenceDocument[] = CERTIFICATION_CATEGORIES.flatMap((category) => {
  const documentType = DOCUMENT_TYPE_OPTIONS[category.code]?.[0];
  if (!documentType) return [];
  return [1, 2].flatMap((grade) =>
    [1, 2, 3, 4].flatMap((classNumber) =>
      MOCK_NAMES.map((studentName, index) => {
        const studentNumber = `${grade}${classNumber}${String(index + 1).padStart(2, "0")}`;
        const displayName = `${category.name}_${documentType}_${studentNumber}.pdf`;
        return {
          fileId: `${category.code}-${studentNumber}`,
          displayName,
          uri: `data:text/plain;charset=utf-8,${encodeURIComponent(displayName)}`,
          categoryCode: category.code,
          documentType,
          studentName,
          studentNumber,
        };
      }),
    ),
  );
});

// shortcut: 서버 모아보기 쿼리(GSMC-Server-V4#337)가 없어 목업을 화면에서 거른다, 쿼리가 나오면 graphqlRequest로 바꾼다.
export async function fetchEvidenceDocuments(filter: EvidenceDocumentFilter): Promise<EvidenceDocumentPage> {
  const matched = MOCK_DOCUMENTS.filter(
    (document) =>
      (filter.grade == null || document.studentNumber[0] === String(filter.grade)) &&
      (filter.classNumber == null || document.studentNumber[1] === String(filter.classNumber)) &&
      (filter.categoryCode == null || document.categoryCode === filter.categoryCode) &&
      (filter.documentType == null || document.documentType === filter.documentType),
  );
  const start = (filter.page - 1) * DOCUMENT_PAGE_SIZE;
  return {
    documents: matched.slice(start, start + DOCUMENT_PAGE_SIZE),
    totalCount: matched.length,
    totalPages: Math.max(1, Math.ceil(matched.length / DOCUMENT_PAGE_SIZE)),
  };
}
