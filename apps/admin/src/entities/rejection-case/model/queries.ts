import { useQuery } from "@tanstack/react-query";
import { fetchRejectionCaseDetail, fetchRejectionCases } from "../api/rejectionCase";
import { filterRejectionCases } from "../lib/filterRejectionCases";
import type { RejectionCaseParams } from "./types";

export const rejectionCaseKeys = {
  all: ["rejection-case"] as const,
  list: (year: number) => [...rejectionCaseKeys.all, "list", year] as const,
  detail: (id: string) => [...rejectionCaseKeys.all, "detail", id] as const,
};

export function useRejectionCasesQuery({ year, category, keyword }: RejectionCaseParams) {
  return useQuery({
    queryKey: rejectionCaseKeys.list(year),
    queryFn: () => fetchRejectionCases(year),
    // 영역과 검색어는 받아 둔 연도 데이터에서 거른다.
    select: (cases) => filterRejectionCases(cases, { category, keyword }),
    placeholderData: (previous) => previous,
  });
}

export function useRejectionCaseDetailQuery(id: string) {
  return useQuery({
    queryKey: rejectionCaseKeys.detail(id),
    queryFn: () => fetchRejectionCaseDetail(id),
  });
}
