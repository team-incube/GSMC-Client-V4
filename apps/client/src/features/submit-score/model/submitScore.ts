import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  addScoreOnly,
  addScoreWithFile,
  certificationKeys,
  type AwardCompetitionType,
  type ScoreCategoryType,
} from "@/entities/certification";
import { GraphqlRequestError } from "@repo/lib";
import { deleteFile, uploadFile } from "@/entities/file";
import {
  academicGradeKeys,
  saveMyAcademicGradeSheet,
  submitMyAcademicGrade,
  type AcademicGradeEntry,
} from "@/entities/academic-grade";
import type { LanguageExamType } from "./constants";

// isCustom은 직접 입력을 고른 상태다. 입력한 글자가 선택지와 같아져도 입력창이 사라지지 않게 값과 따로 든다.
// 직접 입력 값은 공백이 섞인 채로 들고 있다가 올릴 때 다듬는다.
export type EvidenceFile = { file: File; documentType: string; isCustom: boolean };

export const hasBlankDocumentType = (files: EvidenceFile[]) => files.some(({ documentType }) => !documentType.trim());

// 제출·수정 버튼을 열어도 되는 파일 상태. 파일이 하나 이상이어야 하고 서류 종류가 모두 정해져 있어야 한다.
export const isEvidenceReady = (files: EvidenceFile[]) => files.length > 0 && !hasBlankDocumentType(files);

// 서버는 files를 파일 ID 순서로 내려주므로 고른 순서가 유지되게 하나씩 올린다.
// 점수에 연결되지 못한 파일은 서버가 정리하지 않으므로, 올리다 실패하거나 서버가 신청을 거절하면 올린 파일을 지운다.
// 타임아웃처럼 서버 처리 여부를 모르는 실패에서는 이미 저장된 점수의 파일을 지울 수 있어 두고 간다.
export async function withUploadedEvidence<T>(files: EvidenceFile[], submit: (fileIds: string[]) => Promise<T>) {
  const fileIds: string[] = [];
  let submitting = false;
  try {
    for (const { file, documentType } of files) {
      fileIds.push(await uploadFile(file, documentType.trim()));
    }
    submitting = true;
    return await submit(fileIds);
  } catch (error) {
    if (!submitting || error instanceof GraphqlRequestError) await Promise.allSettled(fileIds.map(deleteFile));
    throw error;
  }
}

export type ScoreEntry = {
  id: string;
  value: string;
  files: EvidenceFile[];
  activityDate?: string;
  competitionType?: AwardCompetitionType;
};

type SubmitScoreVariables = {
  categoryType: ScoreCategoryType;
  entries: ScoreEntry[];
  // 한 건씩 신청하므로, 중간에 실패해도 이미 신청된 건을 목록에서 뺄 수 있게 알린다.
  onEntrySubmitted?: (entryId: string) => void;
};

const submitScoreKey = ["submit-score"] as const;

export function useSubmitScoreMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: submitScoreKey,
    mutationFn: async ({ categoryType, entries, onEntrySubmitted }: SubmitScoreVariables) => {
      for (const entry of entries) {
        await withUploadedEvidence(entry.files, (fileIds) =>
          addScoreWithFile({
            categoryType,
            value: entry.value,
            fileIds,
            activityDate: entry.activityDate,
            competitionType: entry.competitionType,
          }),
        );
        onEntrySubmitted?.(entry.id);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: certificationKeys.all }),
  });
}

type SubmitLanguageScoreVariables = {
  examType: LanguageExamType;
  // JLPT도 TOEIC 점수로 환산해 보낸다. 서버는 셋을 같은 TOEIC 기준으로 계산한다.
  toeicScore: number;
  files: EvidenceFile[];
  joinAcademy: boolean;
};

export function useSubmitLanguageScoreMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: submitScoreKey,
    mutationFn: async ({ examType, toeicScore, files, joinAcademy }: SubmitLanguageScoreVariables) => {
      await withUploadedEvidence(files, (fileIds) =>
        addScoreWithFile({ categoryType: examType, value: String(toeicScore), fileIds }),
      );
      if (!joinAcademy) return { academyFailed: false };
      try {
        await addScoreOnly("TOEIC_ACADEMY");
        return { academyFailed: false };
      } catch {
        return { academyFailed: true };
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: certificationKeys.all }),
  });
}

// 입력표를 저장한 뒤, 서버가 저장된 입력표로 평균을 계산해 점수를 신청한다.
export function useSubmitAcademicGradeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: submitScoreKey,
    mutationFn: async (entries: AcademicGradeEntry[]) => {
      await saveMyAcademicGradeSheet(entries);
      await submitMyAcademicGrade();
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: certificationKeys.all }),
        queryClient.invalidateQueries({ queryKey: academicGradeKeys.sheet }),
      ]),
  });
}

export function useIsSubmittingScore() {
  return useIsMutating({ mutationKey: submitScoreKey }) > 0;
}
