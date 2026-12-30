import { useId, useState } from "react";
import { toast } from "sonner";
import { Button, Input, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import type { CertificationCategory, CertificationSubmission } from "@/entities/certification";
import { parseExamScore } from "../lib/examScore";
import { toLanguageScore, toToeicBasedScore } from "../lib/format";
import { JLPT_LEVELS, jlptMinScore, type JlptLevel } from "../lib/jlptToeic";
import {
  EDIT_ERROR_MESSAGE,
  LANGUAGE_EXAM_MAX_SCORES,
  LANGUAGE_EXAM_MIN_SCORES,
  LANGUAGE_MAX_EXAM_SCORE,
  LANGUAGE_SCORE_STEP,
} from "../model/constants";
import { useEditScoreMutation } from "../model/editScore";
import { hasBlankDocumentType, type EvidenceFile } from "../model/submitScore";
import { CurrentFile } from "./CurrentFile";
import { FieldLabel } from "./FieldLabel";
import { FileField } from "./FileField";
import { ScoreSummary } from "./ScoreSummary";
import { ToggleGroup } from "./ToggleGroup";

type EditLanguageScoreFormProps = {
  category: CertificationCategory;
  submission: CertificationSubmission;
  onClose: () => void;
};

export function EditLanguageScoreForm({ category, submission, onClose }: EditLanguageScoreFormProps) {
  const [jlptLevel, setJlptLevel] = useState<JlptLevel | null>(null);
  const [scoreInput, setScoreInput] = useState("");
  const [files, setFiles] = useState<EvidenceFile[]>([]);
  const { mutate, isPending } = useEditScoreMutation();
  const errorId = useId();

  // 서버에는 환산한 TOEIC 점수만 남아 있어, JLPT는 급수와 총점을 다시 입력받아 환산한다.
  const isJlpt = submission.examType === "JLPT";
  const maxExamScore = isJlpt ? LANGUAGE_EXAM_MAX_SCORES.JLPT : LANGUAGE_MAX_EXAM_SCORE;
  const minExamScore = isJlpt ? LANGUAGE_EXAM_MIN_SCORES.JLPT : LANGUAGE_EXAM_MIN_SCORES.TOEIC;
  const examScore = parseExamScore(scoreInput, maxExamScore, minExamScore);
  const toeicScore = examScore === null ? null : toToeicBasedScore(isJlpt ? "JLPT" : "TOEIC", examScore, jlptLevel);
  const score = toeicScore === null ? null : toLanguageScore(toeicScore, category.maxScore);
  const invalid = scoreInput !== "" && examScore === null;
  const belowTable = isJlpt && jlptLevel !== null && examScore !== null && toeicScore === null;
  const errorMessage = invalid
    ? `${minExamScore}부터 ${maxExamScore} 사이로 입력해 주세요.`
    : belowTable
      ? `${jlptLevel} 기준 ${jlptMinScore(jlptLevel)}점 이상부터 인정됩니다.`
      : null;
  // JLPT 점수를 바꾸려면 급수와 총점을 모두 입력해 환산이 되어야 한다.
  const scoreIncomplete = isJlpt && (jlptLevel !== null || scoreInput !== "") && toeicScore === null;
  const changed = toeicScore !== null || files.length > 0;

  const handleSave = () => {
    mutate(
      {
        scoreId: submission.id,
        value: toeicScore === null ? undefined : String(toeicScore),
        files,
      },
      {
        onSuccess: () => {
          toast.success("공인점수를 수정했습니다.");
          onClose();
        },
        onError: () => toast.error(EDIT_ERROR_MESSAGE),
      },
    );
  };

  return (
    <>
      <ModalHeader
        title="공인점수 수정"
        subtitle="바꿀 항목만 입력하세요."
        meta={submission.score != null ? `현재 ${submission.score}점` : `최대 ${category.maxScore}점`}
        metaSub={isJlpt ? `TOEIC 환산 ${LANGUAGE_SCORE_STEP}점당 1점` : `${LANGUAGE_SCORE_STEP}점당 1점`}
      />
      <ModalBody className="flex flex-col gap-4">
        {isJlpt && (
          <ToggleGroup
            label="급수 (바꿀 때만 선택)"
            options={JLPT_LEVELS}
            value={jlptLevel}
            disabled={isPending}
            onChange={setJlptLevel}
          />
        )}
        <div className="flex flex-col gap-1.5">
          <Input
            label={isJlpt ? "JLPT 총점" : "취득 점수"}
            unit="점"
            inputMode="numeric"
            placeholder={`${minExamScore} – ${maxExamScore} (바꿀 때만 입력)`}
            value={scoreInput}
            aria-invalid={errorMessage !== null || undefined}
            aria-describedby={errorMessage !== null ? errorId : undefined}
            disabled={isPending}
            onChange={(event) => setScoreInput(event.target.value.replace(/\D/g, "").slice(0, 3))}
          />
          {errorMessage !== null && (
            <p id={errorId} role="alert" className="text-[12px] leading-[18px] text-danger">
              {errorMessage}
            </p>
          )}
          {isJlpt && errorMessage === null && scoreIncomplete && (
            <p className="text-[12px] leading-[18px] text-soft">급수와 총점을 모두 입력해야 점수가 바뀝니다.</p>
          )}
        </div>
        {examScore !== null && toeicScore !== null && score !== null && (
          <ScoreSummary
            label={isJlpt ? `JLPT ${jlptLevel} ${examScore}점 = TOEIC ${toeicScore}점` : `취득 점수 ${examScore}점`}
            score={score}
          />
        )}
        <div className="flex flex-col gap-2">
          <FieldLabel>증빙 파일</FieldLabel>
          <CurrentFile fileNames={submission.fileNames} replaced={files.length > 0} />
          <FileField
            categoryCode={category.code}
            placeholder="새 파일로 교체 (선택)"
            files={files}
            disabled={isPending}
            onChange={setFiles}
          />
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" disabled={isPending} onClick={onClose}>
          취소
        </Button>
        <Button
          disabled={hasBlankDocumentType(files) || invalid || scoreIncomplete || !changed || isPending}
          onClick={handleSave}
        >
          {isPending ? "저장 중…" : "저장하기"}
        </Button>
      </ModalFooter>
    </>
  );
}
