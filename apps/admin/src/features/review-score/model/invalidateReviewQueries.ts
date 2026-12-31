import type { QueryClient } from "@tanstack/react-query";
import { documentKeys } from "@/entities/document";
import { rankingKeys } from "@/entities/ranking";
import { rejectionCaseKeys } from "@/entities/rejection-case";
import { scoreKeys } from "@/entities/score";
import { studentKeys } from "@/entities/student";

// 심사 결과는 학생 점수와 순위, 서류의 심사 상태, 반려 사례에도 반영되므로 함께 무효화한다.
export async function invalidateReviewQueries(queryClient: QueryClient, { refetchScores }: { refetchScores: boolean }) {
  // 심사 전에 시작한 조회가 늦게 끝나면 무효화 표시를 지워 옛 목록이 남는다.
  await Promise.all([
    queryClient.cancelQueries({ queryKey: [...scoreKeys.all, "reviewed"] }),
    queryClient.cancelQueries({ queryKey: [...scoreKeys.all, "recent"] }),
  ]);
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: scoreKeys.all, refetchType: refetchScores ? "active" : "none" }),
    queryClient.invalidateQueries({ queryKey: studentKeys.all }),
    queryClient.invalidateQueries({ queryKey: rankingKeys.all }),
    queryClient.invalidateQueries({ queryKey: documentKeys.all }),
    queryClient.invalidateQueries({ queryKey: rejectionCaseKeys.all }),
  ]);
}
