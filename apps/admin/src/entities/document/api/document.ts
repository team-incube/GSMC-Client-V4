import { CERTIFICATION_CATEGORIES, graphqlRequest } from "@repo/lib";
import type { ScoreStatus } from "@/shared/config";
import { fetchAllPages } from "@/shared/lib";
import type {
  EvidenceDocument,
  EvidenceDocumentConditions,
  EvidenceDocumentFilter,
  EvidenceDocumentPage,
} from "../model/types";

export const DOCUMENT_PAGE_SIZE = 20;
// 서버가 허용하는 페이지당 최대 결과 수
const MAX_PAGE_SIZE = 100;

const EVIDENCE_DOCUMENTS = `
  query($input: SearchEvidenceDocumentInput!) {
    evidenceDocuments(input: $input) {
      items {
        file { id displayName documentType downloadUri }
        scoreId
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
      scoreId: string;
      scoreStatus: ScoreStatus;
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
      scoreId: item.scoreId,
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
  const documents = await fetchAllPages(async (page) => {
    const result = await fetchPage(conditions, page + 1, MAX_PAGE_SIZE);
    return { items: result.documents, totalPages: result.totalPages };
  }, signal);
  // 받는 사이 목록이 바뀌면 경계의 파일이 겹치거나 빠질 수 있다. 겹친 파일만 거르고, 빠진 파일은 다음 조회에서 채워진다.
  return [...new Map(documents.map((document) => [document.fileId, document])).values()];
}
