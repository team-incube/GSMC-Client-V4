import { useMemo } from "react";
import {
  DOCUMENT_PAGE_SIZE,
  type EvidenceDocumentFilter,
  matchesDocument,
  useAllEvidenceDocumentsQuery,
  useEvidenceDocumentsQuery,
} from "@/entities/document";

// shortcut: 서버에 키워드 조건이 없어 검색할 때만 전체를 받아 화면에서 거른다, GSMC-Server-V4#395가 반영되면 서버 검색으로 바꾼다.
export function useDocumentList(filter: EvidenceDocumentFilter, query: string, { enabled }: { enabled: boolean }) {
  const { page, ...conditions } = filter;
  const keyword = query.trim().toLowerCase();
  const isSearching = keyword !== "";

  const pageQuery = useEvidenceDocumentsQuery(filter, { enabled: enabled && !isSearching });
  const allQuery = useAllEvidenceDocumentsQuery(conditions, { enabled: enabled && isSearching });

  const allDocuments = allQuery.data;
  const matched = useMemo(
    () => allDocuments?.filter((document) => matchesDocument(document, keyword)),
    [allDocuments, keyword],
  );

  if (!isSearching) return pageQuery;

  const { isError, isPlaceholderData, refetch } = allQuery;
  return {
    data: matched && {
      documents: matched.slice((page - 1) * DOCUMENT_PAGE_SIZE, page * DOCUMENT_PAGE_SIZE),
      totalCount: matched.length,
      totalPages: Math.max(1, Math.ceil(matched.length / DOCUMENT_PAGE_SIZE)),
    },
    isError,
    isPlaceholderData,
    refetch,
  };
}
