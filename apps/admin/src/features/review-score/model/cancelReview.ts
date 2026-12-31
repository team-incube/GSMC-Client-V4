import { mutationOptions, type QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelScoreReview } from "@/entities/score";
import { invalidateReviewQueries } from "./invalidateReviewQueries";

export const cancelReviewMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationFn: cancelScoreReview,
    onSettled: () => invalidateReviewQueries(queryClient, { refetchScores: true }),
  });

export function useCancelReviewMutation() {
  return useMutation(cancelReviewMutationOptions(useQueryClient()));
}
