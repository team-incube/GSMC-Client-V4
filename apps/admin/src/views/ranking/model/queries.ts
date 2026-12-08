import { useQuery } from "@tanstack/react-query";
import { fetchRanking } from "../api/ranking";
import type { RankingParams } from "./types";

export function useRankingQuery(params: RankingParams) {
  return useQuery({
    queryKey: ["ranking", params],
    queryFn: () => fetchRanking(params),
    placeholderData: (previous) => previous,
  });
}
