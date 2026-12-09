import { useQuery } from "@tanstack/react-query";
import { fetchRejectionCases } from "../api/rejectionCase";
import type { RejectionCaseParams } from "./types";

export const rejectionCaseKeys = {
  all: ["rejection-case"] as const,
  list: (params: RejectionCaseParams) => [...rejectionCaseKeys.all, "list", params] as const,
};

export function useRejectionCasesQuery(params: RejectionCaseParams) {
  return useQuery({
    queryKey: rejectionCaseKeys.list(params),
    queryFn: () => fetchRejectionCases(params),
    placeholderData: (previous) => previous,
  });
}
