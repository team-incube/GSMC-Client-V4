import { mutationOptions, type QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelScoreReview, type ReviewedScore, type ReviewedScorePage, scoreKeys } from "@/entities/score";
import { removeCancelledFromPage, removeCancelledScore } from "../lib/removeCancelledScore";
import { invalidateReviewQueries } from "./invalidateReviewQueries";

export const cancelReviewMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationFn: cancelScoreReview,
    // 다시 받는 동안 취소한 건이 이전 결과로 남지 않게 목록 캐시에서 바로 뺀다.
    onSuccess: (_, { scoreId }) => {
      queryClient.setQueriesData<ReviewedScorePage>({ queryKey: [...scoreKeys.all, "reviewed"] }, (prev) =>
        removeCancelledFromPage(prev, scoreId),
      );
      queryClient.setQueriesData<ReviewedScore[]>({ queryKey: [...scoreKeys.all, "recent"] }, (prev) =>
        removeCancelledScore(prev, scoreId),
      );
    },
    // Promise를 돌려주면 재조회가 끝날 때까지 완료 안내가 늦어진다.
    onSettled: () => {
      void invalidateReviewQueries(queryClient, { refetchScores: true });
    },
  });

export function useCancelReviewMutation() {
  return useMutation(cancelReviewMutationOptions(useQueryClient()));
}
