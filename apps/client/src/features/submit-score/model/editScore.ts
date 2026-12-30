import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { certificationKeys, patchMyScore, type AwardCompetitionType } from "@/entities/certification";
import { withUploadedEvidence, type EvidenceFile } from "./submitScore";

type EditScoreVariables = {
  scoreId: string;
  value?: string;
  activityDate?: string;
  competitionType?: AwardCompetitionType;
  // 새로 고른 파일이 있을 때만 교체한다.
  files?: EvidenceFile[];
};

const editScoreKey = ["edit-score"] as const;

export function useEditScoreMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: editScoreKey,
    mutationFn: async ({ files, ...input }: EditScoreVariables) => {
      if (!files?.length) return patchMyScore(input);
      return withUploadedEvidence(files, (fileIds) => patchMyScore({ ...input, fileIds }));
    },
    // 실패했을 때도 그사이 심사가 끝났을 수 있으니 목록을 새로 받는다.
    onSettled: () => queryClient.invalidateQueries({ queryKey: certificationKeys.all }),
  });
}

export function useIsEditingScore() {
  return useIsMutating({ mutationKey: editScoreKey }) > 0;
}
