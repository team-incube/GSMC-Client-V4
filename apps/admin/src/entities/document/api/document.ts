import { getPrimaryCategoryType, graphqlRequest } from "@repo/lib";
import type { DocumentScoreStatus, EvidenceDocumentFilter, EvidenceDocumentPage } from "../model/types";

export const DOCUMENT_PAGE_SIZE = 20;

const EVIDENCE_DOCUMENTS = `
  query($input: SearchEvidenceDocumentInput!) {
    evidenceDocuments(input: $input) {
      items {
        file { id displayName documentType downloadUri }
        scoreStatus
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
      scoreStatus: DocumentScoreStatus;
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

export async function fetchEvidenceDocuments(filter: EvidenceDocumentFilter): Promise<EvidenceDocumentPage> {
  // shortcut: 서버가 카테고리를 하나만 받아 공인점수는 TOEIC만 거른다(JLPT·JPT 제외), 필요해지면 서버에 목록 필터를 요청한다.
  const categoryType = filter.categoryCode ? getPrimaryCategoryType(filter.categoryCode) : undefined;
  const { evidenceDocuments } = await graphqlRequest<EvidenceDocumentsResponse>(EVIDENCE_DOCUMENTS, {
    input: {
      grade: filter.grade ?? undefined,
      classNumber: filter.classNumber ?? undefined,
      categoryType,
      documentType: filter.documentType ?? undefined,
      scoreStatus: filter.scoreStatus ?? undefined,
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
      scoreStatus: item.scoreStatus,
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
