import { CERTIFICATION_CATEGORIES, graphqlRequest } from "@repo/lib";
import type { EvidenceDocumentFilter, EvidenceDocumentPage } from "../model/types";

export const DOCUMENT_PAGE_SIZE = 20;

const EVIDENCE_DOCUMENTS = `
  query($input: SearchEvidenceDocumentInput!) {
    evidenceDocuments(input: $input) {
      items {
        file { id displayName documentType downloadUri }
        categoryKoreanName
        name
        grade
        classNumber
        number
      }
      totalPages
      totalElements
    }
  }
`;

type EvidenceDocumentsResponse = {
  evidenceDocuments: {
    items: {
      file: { id: string; displayName: string; documentType: string | null; downloadUri: string };
      categoryKoreanName: string;
      name: string;
      grade: number | null;
      classNumber: number | null;
      number: number | null;
    }[];
    totalPages: number;
    totalElements: number;
  };
};

// 화면 항목을 서버 CategoryType 하나로 바꾼다. 전체면 undefined.
function toCategoryType(categoryCode: EvidenceDocumentFilter["categoryCode"]) {
  // shortcut: 서버가 카테고리를 하나만 받아 공인점수는 TOEIC만 거른다(JLPT·JPT 제외), 필요해지면 서버에 목록 필터를 요청한다. 공용 apiTypes 순서에 기대지 않도록 직접 지정한다.
  if (categoryCode === "LANGUAGE_SCORE") return "TOEIC";
  return CERTIFICATION_CATEGORIES.find((category) => category.code === categoryCode)?.apiTypes[0];
}

export async function fetchEvidenceDocuments(filter: EvidenceDocumentFilter): Promise<EvidenceDocumentPage> {
  const categoryType = toCategoryType(filter.categoryCode);
  const { evidenceDocuments } = await graphqlRequest<EvidenceDocumentsResponse>(EVIDENCE_DOCUMENTS, {
    input: {
      grade: filter.grade ?? undefined,
      classNumber: filter.classNumber ?? undefined,
      categoryType,
      documentType: filter.documentType ?? undefined,
      limit: DOCUMENT_PAGE_SIZE,
      page: filter.page - 1,
    },
  });
  return {
    documents: evidenceDocuments.items.map((item) => ({
      fileId: item.file.id,
      displayName: item.file.displayName,
      downloadUri: item.file.downloadUri,
      categoryName: item.categoryKoreanName,
      documentType: item.file.documentType ?? "증빙",
      studentName: item.name,
      // 학년·반·번호 중 하나라도 없으면 학번을 만들지 않는다.
      studentNumber:
        item.grade && item.classNumber && item.number
          ? `${item.grade}${item.classNumber}${String(item.number).padStart(2, "0")}`
          : "",
    })),
    totalCount: evidenceDocuments.totalElements,
    totalPages: Math.max(1, evidenceDocuments.totalPages),
  };
}
