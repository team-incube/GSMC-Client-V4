import { useQuery } from "@tanstack/react-query";
import { fetchRanking } from "../api/ranking";
import type { RankingParams } from "./types";

export const rankingKeys = {
  all: ["ranking"] as const,
  list: (params: RankingParams) => [...rankingKeys.all, "list", params] as const,
};

export function useRankingQuery(params: RankingParams) {
  return useQuery({
    queryKey: rankingKeys.list(params),
    queryFn: () => fetchRanking(params),
    placeholderData: (previous) => previous,
  });
}
