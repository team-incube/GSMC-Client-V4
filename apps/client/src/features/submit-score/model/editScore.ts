import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { certificationKeys, patchMyScore, type AwardCompetitionType } from "@/entities/certification";
import { uploadFile } from "@/entities/file";
import type { EvidenceFile } from "./submitScore";

type EditScoreVariables = {
  scoreId: string;
  value?: string;
  activityDate?: string;
  competitionType?: AwardCompetitionType;
  // 새로 고른 파일이 있을 때만 교체한다.
  file?: EvidenceFile | null;
};

const editScoreKey = ["edit-score"] as const;

export function useEditScoreMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: editScoreKey,
    mutationFn: async ({ file, ...input }: EditScoreVariables) => {
      const fileId = file ? await uploadFile(file.file, file.documentType) : undefined;
      await patchMyScore({ ...input, fileId });
    },
    // 실패했을 때도 그사이 심사가 끝났을 수 있으니 목록을 새로 받는다.
    onSettled: () => queryClient.invalidateQueries({ queryKey: certificationKeys.all }),
  });
}

export function useIsEditingScore() {
  return useIsMutating({ mutationKey: editScoreKey }) > 0;
}
