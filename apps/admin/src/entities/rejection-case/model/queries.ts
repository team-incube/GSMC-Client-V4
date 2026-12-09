import { useQuery } from "@tanstack/react-query";
import { fetchRejectionCases } from "../api/rejectionCase";
import type { RejectionCaseParams } from "./types";

export const rejectionCaseKeys = {
  all: ["rejection-case"] as const,
  list: (year: number) => [...rejectionCaseKeys.all, "list", year] as const,
};

export function useRejectionCasesQuery({ year, category }: RejectionCaseParams) {
  return useQuery({
    queryKey: rejectionCaseKeys.list(year),
    queryFn: () => fetchRejectionCases(year),
    // 영역 선택은 받아 둔 연도 데이터에서 거른다.
    select: (cases) => (category == null ? cases : cases.filter((item) => item.category === category)),
    placeholderData: (previous) => previous,
  });
}
