import { mutationOptions, type QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentKeys } from "@/entities/document";
import { rejectionCaseKeys } from "@/entities/rejection-case";
import { approveScore, rejectScore, scoreKeys, type PendingScoreItemDto } from "@/entities/score";
import { studentKeys } from "@/entities/student";
import { removeReviewedScore } from "../lib/removeReviewedScore";

type ReviewVariables = { scoreId: string; decision: "approve" } | { scoreId: string; decision: "reject"; reason: string };

export const reviewScoreMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationFn: (variables: ReviewVariables) =>
      variables.decision === "approve"
        ? approveScore(variables.scoreId)
        : rejectScore(variables.scoreId, variables.reason),
    // 재조회가 끝나기 전에 같은 건을 다시 열어 중복 처리하지 않도록, 처리한 건을 목록 캐시에서 바로 뺀다.
    onSuccess: (_, { scoreId }) =>
      queryClient.setQueriesData<PendingScoreItemDto[]>({ queryKey: [...scoreKeys.all, "pending"] }, (prev) =>
        removeReviewedScore(prev, scoreId),
      ),
    // 심사 결과는 학생 점수, 서류의 심사 상태, 반려 사례에도 반영되므로 함께 무효화한다.
    onSettled: async () => {
      // 심사 전에 시작한 조회가 늦게 끝나면 무효화 표시를 지워 옛 목록이 남는다.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: [...scoreKeys.all, "reviewed"] }),
        queryClient.cancelQueries({ queryKey: [...scoreKeys.all, "recent"] }),
      ]);
      await Promise.all([
        // 처리한 건은 위에서 뺐으니 목록은 즉시 재조회하지 않고 다음 마운트 때 받는다.
        queryClient.invalidateQueries({ queryKey: scoreKeys.all, refetchType: "none" }),
        queryClient.invalidateQueries({ queryKey: studentKeys.all }),
        queryClient.invalidateQueries({ queryKey: documentKeys.all }),
        queryClient.invalidateQueries({ queryKey: rejectionCaseKeys.all }),
      ]);
    },
  });

export function useReviewScoreMutation() {
  return useMutation(reviewScoreMutationOptions(useQueryClient()));
}
