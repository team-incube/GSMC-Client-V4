import { useQuery } from "@tanstack/react-query";
import { type PendingScoreItemDto, pendingScoreItemsQueryOptions, toPendingScores } from "@/entities/score";

type Filter = { grade: number | null; classNumber: number | null };

const selectPendingScores = (items: PendingScoreItemDto[]) => ({
  scores: toPendingScores(items),
});

export function usePendingScoresQuery(filter: Filter, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    ...pendingScoreItemsQueryOptions(filter),
    select: selectPendingScores,
    placeholderData: (previous) => previous,
  });
}
