import { CERTIFICATION_CATEGORIES, graphqlRequest } from "@repo/lib";
import type {
  DocumentScoreStatus,
  EvidenceDocument,
  EvidenceDocumentConditions,
  EvidenceDocumentFilter,
  EvidenceDocumentPage,
} from "../model/types";

export const DOCUMENT_PAGE_SIZE = 20;
// 서버가 허용하는 페이지당 최대 결과 수
const MAX_PAGE_SIZE = 100;
const MAX_CONCURRENT_REQUESTS = 4;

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

async function fetchPage(
  conditions: EvidenceDocumentConditions,
  page: number,
  limit: number,
): Promise<EvidenceDocumentPage> {
  const categoryTypes = CERTIFICATION_CATEGORIES.find(({ code }) => code === conditions.categoryCode)?.apiTypes;
  const { evidenceDocuments } = await graphqlRequest<EvidenceDocumentsResponse>(EVIDENCE_DOCUMENTS, {
    input: {
      grade: conditions.grade ?? undefined,
      classNumber: conditions.classNumber ?? undefined,
      categoryTypes,
      documentType: conditions.documentType ?? undefined,
      scoreStatus: conditions.scoreStatus ?? undefined,
      limit,
      page: page - 1,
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

export function fetchEvidenceDocuments({ page, ...conditions }: EvidenceDocumentFilter) {
  return fetchPage(conditions, page, DOCUMENT_PAGE_SIZE);
}

export async function fetchAllEvidenceDocuments(
  conditions: EvidenceDocumentConditions,
  signal?: AbortSignal,
): Promise<EvidenceDocument[]> {
  const first = await fetchPage(conditions, 1, MAX_PAGE_SIZE);
  const restPages = Array.from({ length: first.totalPages - 1 }, (_, i) => i + 2);
  const documents = [...first.documents];
  for (let i = 0; i < restPages.length; i += MAX_CONCURRENT_REQUESTS) {
    signal?.throwIfAborted();
    const chunk = restPages.slice(i, i + MAX_CONCURRENT_REQUESTS);
    const results = await Promise.all(chunk.map((page) => fetchPage(conditions, page, MAX_PAGE_SIZE)));
    documents.push(...results.flatMap((result) => result.documents));
  }
  // 받는 사이 목록이 바뀌면 경계의 파일이 겹치거나 빠질 수 있다. 겹친 파일만 거르고, 빠진 파일은 다음 조회에서 채워진다.
  return [...new Map(documents.map((document) => [document.fileId, document])).values()];
}
