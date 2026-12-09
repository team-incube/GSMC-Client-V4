import { useQuery } from "@tanstack/react-query";
import { getPrimaryCategoryType, type CertificationCategoryCode } from "./certification";
import { graphqlRequest } from "./graphql";

const DOCUMENT_TYPE_OPTIONS_QUERY = `
  query($categoryType: CategoryType!) {
    documentTypeOptions(categoryType: $categoryType)
  }
`;

// 서류 종류 선택지는 서버가 정한다. 목록 끝에 CUSTOM_DOCUMENT_TYPE을 붙이면 직접 입력할 수 있다.
export const CUSTOM_DOCUMENT_TYPE = "직접 입력";

// 증빙 파일을 내는 화면 항목. 교사 서류 모아보기의 카테고리 필터에 쓴다.
export const EVIDENCE_CATEGORY_CODES: CertificationCategoryCode[] = [
  "READING",
  "VOLUNTEER",
  "JOB_SKILL",
  "LICENSE",
  "TOPCIT",
  "LANGUAGE_SCORE",
  "AWARD",
  "NEWROW_SCHOOL",
  "EXTERNAL_ACTIVITY",
];

// 화면 항목의 서류 종류 선택지를 서버에서 받아 온다.
// 공인점수는 TOEIC으로 묻는다(JLPT·JPT는 같은 선택지, TOEIC_ACADEMY는 서류 종류가 달라 반영되지 않는다).
export function useDocumentTypeOptionsQuery(categoryCode: CertificationCategoryCode | null) {
  const categoryType = categoryCode ? getPrimaryCategoryType(categoryCode) : undefined;
  return useQuery({
    queryKey: ["documentTypeOptions", categoryType],
    queryFn: async () => {
      const { documentTypeOptions } = await graphqlRequest<{ documentTypeOptions: string[] }>(
        DOCUMENT_TYPE_OPTIONS_QUERY,
        { categoryType },
      );
      return documentTypeOptions;
    },
    enabled: categoryType != null,
    // 실패했을 때 입력이 오래 막혀 있지 않도록 재시도를 한 번으로 줄인다.
    retry: 1,
    // 선택지는 거의 바뀌지 않아 화면을 오갈 때마다 다시 받지 않는다.
    staleTime: 10 * 60 * 1000,
  });
}
