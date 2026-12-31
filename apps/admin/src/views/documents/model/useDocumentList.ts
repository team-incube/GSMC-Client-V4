import { useMemo } from "react";
import {
  DOCUMENT_PAGE_SIZE,
  type EvidenceDocumentFilter,
  matchesDocument,
  useAllEvidenceDocumentsQuery,
  useEvidenceDocumentsQuery,
} from "@/entities/document";
import { useSubmissionScoreIdsQuery } from "@/entities/score";
import { useDebouncedValue } from "@/shared/lib";

// shortcut: 서버에 키워드 조건이 없어 검색할 때만 전체를 받아 화면에서 거른다, GSMC-Server-V4#395가 반영되면 서버 검색으로 바꾼다.
// 활동명·증빙 내용은 서류 응답에 없어 점수 검색 결과와 점수 id로 잇는다. 점수 검색에 나오지 않는 이전 승인의 서류는
// 파일 이름·학생으로만 찾을 수 있다.
export function useDocumentList(filter: EvidenceDocumentFilter, query: string, { enabled }: { enabled: boolean }) {
  const { page, ...conditions } = filter;
  const { grade, classNumber } = filter;
  const trimmedQuery = query.trim();
  const keyword = trimmedQuery.toLowerCase();
  const submissionKeyword = useDebouncedValue(trimmedQuery);
  const isSearching = keyword !== "";

  const pageQuery = useEvidenceDocumentsQuery(filter, { enabled: enabled && !isSearching });
  const allQuery = useAllEvidenceDocumentsQuery(conditions, { enabled: enabled && isSearching });
  const submissionQuery = useSubmissionScoreIdsQuery(
    { grade, classNumber, keyword: submissionKeyword },
    { enabled: enabled && isSearching && submissionKeyword !== "" },
  );

  const allDocuments = allQuery.data;
  const submissionScoreIds = submissionQuery.data;
  const matched = useMemo(
    () =>
      allDocuments?.filter(
        (document) => matchesDocument(document, keyword) || submissionScoreIds?.has(document.scoreId),
      ),
    [allDocuments, submissionScoreIds, keyword],
  );

  if (!isSearching) {
    return {
      data: pageQuery.data,
      isError: pageQuery.isError,
      isPlaceholderData: pageQuery.isPlaceholderData,
      refetch: pageQuery.refetch,
      isSubmissionSearchError: false,
      refetchSubmissionSearch: submissionQuery.refetch,
    };
  }

  const isSubmissionSearching =
    submissionKeyword !== trimmedQuery || submissionQuery.isLoading || submissionQuery.isPlaceholderData;
  // 제출 내용 검색이 끝나기 전에는 결과가 없다고 단정하지 않는다.
  const documents = matched?.length || !isSubmissionSearching ? matched : undefined;

  return {
    data: documents && {
      documents: documents.slice((page - 1) * DOCUMENT_PAGE_SIZE, page * DOCUMENT_PAGE_SIZE),
      totalCount: documents.length,
      totalPages: Math.max(1, Math.ceil(documents.length / DOCUMENT_PAGE_SIZE)),
    },
    isError: allQuery.isError,
    isPlaceholderData: allQuery.isPlaceholderData || isSubmissionSearching,
    refetch: allQuery.refetch,
    isSubmissionSearchError: submissionQuery.isError,
    refetchSubmissionSearch: submissionQuery.refetch,
  };
}
