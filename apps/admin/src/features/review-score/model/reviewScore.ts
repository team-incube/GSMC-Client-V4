import { mutationOptions, type QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { approveScore, rejectScore, scoreKeys, type PendingScoreItemDto } from "@/entities/score";
import { removeReviewedScore } from "../lib/removeReviewedScore";
import { invalidateReviewQueries } from "./invalidateReviewQueries";

type ReviewVariables = { scoreId: string; version: number } & (
  | { decision: "approve" }
  | { decision: "reject"; reason: string }
);

export const reviewScoreMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationFn: (variables: ReviewVariables) =>
      variables.decision === "approve"
        ? approveScore(variables)
        : rejectScore(variables),
    // 재조회가 끝나기 전에 같은 건을 다시 열어 중복 처리하지 않도록, 처리한 건을 목록 캐시에서 바로 뺀다.
    onSuccess: (_, { scoreId }) =>
      queryClient.setQueriesData<PendingScoreItemDto[]>({ queryKey: [...scoreKeys.all, "pending"] }, (prev) =>
        removeReviewedScore(prev, scoreId),
      ),
    // 처리한 건은 위에서 뺐으니 즉시 재조회하지 않는다. 실패했으면 다른 처리로 바뀐 건일 수 있어 목록을 다시 받는다.
    // Promise를 돌려주면 재조회가 끝날 때까지 결과 안내가 늦어진다.
    onSettled: (_, error) => {
      void invalidateReviewQueries(queryClient, { refetchScores: error != null });
    },
  });

export function useReviewScoreMutation() {
  return useMutation(reviewScoreMutationOptions(useQueryClient()));
}
