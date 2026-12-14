import { useId, useState } from "react";
import { toast } from "sonner";
import { Button, Input, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import type { CertificationCategory } from "@/entities/certification";
import { parseExamScore } from "../lib/examScore";
import { toLanguageScore, toToeicBasedScore } from "../lib/format";
import { JLPT_LEVELS, jlptMinScore, type JlptLevel } from "../lib/jlptToeic";
import {
  LANGUAGE_EXAM_MAX_SCORES,
  LANGUAGE_EXAM_MIN_SCORES,
  LANGUAGE_EXAM_TYPES,
  LANGUAGE_SCORE_STEP,
  SUBMIT_ERROR_MESSAGE,
  TOEIC_ACADEMY_BONUS,
  type LanguageExamType,
} from "../model/constants";
import { useSubmitLanguageScoreMutation, type EvidenceFile } from "../model/submitScore";
import { AcademyCheckbox } from "./AcademyCheckbox";
import { FieldLabel } from "./FieldLabel";
import { FileField } from "./FileField";
import { ScoreSummary } from "./ScoreSummary";
import { ToggleGroup } from "./ToggleGroup";

type LanguageScoreFormProps = {
  category: CertificationCategory;
  onClose: () => void;
};

export function LanguageScoreForm({ category, onClose }: LanguageScoreFormProps) {
  const [examType, setExamType] = useState<LanguageExamType>("TOEIC");
  // 급수마다 환산표가 달라 기본값을 두지 않고 직접 고르게 한다.
  const [jlptLevel, setJlptLevel] = useState<JlptLevel | null>(null);
  const [scoreInput, setScoreInput] = useState("");
  const [joinAcademy, setJoinAcademy] = useState(false);
  const [file, setFile] = useState<EvidenceFile | null>(null);
  const { mutate, isPending } = useSubmitLanguageScoreMutation();
  const errorId = useId();

  const isJlpt = examType === "JLPT";
  const academyApplied = examType === "TOEIC" && joinAcademy;
  const maxExamScore = LANGUAGE_EXAM_MAX_SCORES[examType];
  const minExamScore = LANGUAGE_EXAM_MIN_SCORES[examType];
  const examScore = parseExamScore(scoreInput, maxExamScore, minExamScore);
  const toeicScore = examScore === null ? null : toToeicBasedScore(examType, examScore, jlptLevel);
  const score =
    toeicScore === null
      ? null
      : Math.min(
          toLanguageScore(toeicScore, category.maxScore) + (academyApplied ? TOEIC_ACADEMY_BONUS : 0),
          category.maxScore,
        );
  const invalid = scoreInput !== "" && examScore === null;
  // 불합격 점수는 환산표에 대응 구간이 없다.
  const belowTable = isJlpt && jlptLevel !== null && examScore !== null && toeicScore === null;
  const errorMessage = invalid
    ? `${minExamScore}부터 ${maxExamScore} 사이로 입력해 주세요.`
    : belowTable
      ? `${jlptLevel} 기준 ${jlptMinScore(jlptLevel)}점 이상부터 인정됩니다.`
      : null;

  const handleSubmit = () => {
    if (toeicScore === null || !file?.documentType) return;
    mutate(
      { examType, toeicScore, file, joinAcademy: academyApplied },
      {
        onSuccess: ({ academyFailed }) => {
          if (academyFailed) {
            toast.warning(
              "공인점수는 제출했지만 토익사관학교 참여는 신청하지 못했습니다. 공인점수를 다시 제출하면서 참여를 체크해 주세요.",
            );
          } else {
            toast.success("공인점수를 제출했습니다.");
          }
          onClose();
        },
        onError: () => toast.error(SUBMIT_ERROR_MESSAGE),
      },
    );
  };

  return (
    <>
      <ModalHeader
        title="공인점수"
        meta={`최대 ${category.maxScore}점`}
        metaSub={isJlpt ? `TOEIC 환산 ${LANGUAGE_SCORE_STEP}점당 1점` : `${LANGUAGE_SCORE_STEP}점당 1점`}
      />
      <ModalBody className="flex flex-col gap-4">
        <ToggleGroup
          label="시험 종류"
          options={LANGUAGE_EXAM_TYPES}
          value={examType}
          disabled={isPending}
          onChange={setExamType}
        />
        {isJlpt && (
          <ToggleGroup
            label="급수"
            options={JLPT_LEVELS}
            value={jlptLevel}
            disabled={isPending}
            onChange={setJlptLevel}
          />
        )}
        <div className="flex flex-col gap-1.5">
          <Input
            label={isJlpt ? "총점" : "취득 점수"}
            unit="점"
            inputMode="numeric"
            placeholder={`${minExamScore} – ${maxExamScore}`}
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
          {isJlpt && jlptLevel === null && examScore !== null && (
            <p className="text-[12px] leading-[18px] text-soft">급수를 고르면 TOEIC 점수로 환산합니다.</p>
          )}
        </div>
        {examType === "TOEIC" && (
          <AcademyCheckbox checked={joinAcademy} disabled={isPending} onChange={setJoinAcademy} />
        )}
        {examScore !== null && toeicScore !== null && score !== null && (
          <ScoreSummary
            label={
              isJlpt ? (
                <>
                  JLPT {jlptLevel} {examScore}점 = TOEIC {toeicScore}점
                </>
              ) : (
                <>
                  {examType} {examScore}점{academyApplied && " + 토익사관학교"}
                </>
              )
            }
            score={score}
          />
        )}
        <div className="flex flex-col gap-2">
          <FieldLabel>증빙 파일</FieldLabel>
          <FileField
            categoryCode={category.code}
            placeholder="성적표 첨부"
            file={file}
            disabled={isPending}
            onChange={setFile}
          />
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" disabled={isPending} onClick={onClose}>
          취소
        </Button>
        <Button disabled={score === null || !file?.documentType || isPending} onClick={handleSubmit}>
          {isPending ? "제출 중…" : score !== null ? `제출하기 (${score}점)` : "제출하기"}
        </Button>
      </ModalFooter>
    </>
  );
}
