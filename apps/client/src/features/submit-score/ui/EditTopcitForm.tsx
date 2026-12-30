import { useId, useState } from "react";
import { toast } from "sonner";
import { Button, Input, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import type { CertificationCategory, CertificationSubmission } from "@/entities/certification";
import { parseExamScore } from "../lib/examScore";
import { toTopcitScore } from "../lib/format";
import { EDIT_ERROR_MESSAGE, TOPCIT_MAX_EXAM_SCORE, TOPCIT_SCORE_STEP } from "../model/constants";
import { useEditScoreMutation } from "../model/editScore";
import { hasBlankDocumentType, type EvidenceFile } from "../model/submitScore";
import { CurrentFile } from "./CurrentFile";
import { FieldLabel } from "./FieldLabel";
import { FileField } from "./FileField";
import { ScoreSummary } from "./ScoreSummary";

type EditTopcitFormProps = {
  category: CertificationCategory;
  submission: CertificationSubmission;
  onClose: () => void;
};

export function EditTopcitForm({ category, submission, onClose }: EditTopcitFormProps) {
  const [scoreInput, setScoreInput] = useState("");
  const [files, setFiles] = useState<EvidenceFile[]>([]);
  const { mutate, isPending } = useEditScoreMutation();
  const errorId = useId();

  const examScore = parseExamScore(scoreInput, TOPCIT_MAX_EXAM_SCORE);
  const score = examScore === null ? null : toTopcitScore(examScore, category.maxScore);
  const invalid = scoreInput !== "" && examScore === null;
  const changed = examScore !== null || files.length > 0;

  const handleSave = () => {
    mutate(
      {
        scoreId: submission.id,
        value: examScore === null ? undefined : String(examScore),
        files,
      },
      {
        onSuccess: () => {
          toast.success("TOPCIT 점수를 수정했습니다.");
          onClose();
        },
        onError: () => toast.error(EDIT_ERROR_MESSAGE),
      },
    );
  };

  return (
    <>
      <ModalHeader
        title="TOPCIT 수정"
        subtitle="바꿀 항목만 입력하세요."
        meta={submission.score != null ? `현재 ${submission.score}점` : `최대 ${category.maxScore}점`}
        metaSub={`${TOPCIT_SCORE_STEP}점당 1점 · 반올림`}
      />
      <ModalBody className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Input
            label="취득점수"
            unit="점"
            inputMode="numeric"
            placeholder={`0 – ${TOPCIT_MAX_EXAM_SCORE} (바꿀 때만 입력)`}
            value={scoreInput}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? errorId : undefined}
            disabled={isPending}
            onChange={(event) => setScoreInput(event.target.value.replace(/\D/g, "").slice(0, 4))}
          />
          {invalid && (
            <p id={errorId} role="alert" className="text-[12px] leading-[18px] text-danger">
              1부터 {TOPCIT_MAX_EXAM_SCORE} 사이로 입력해 주세요.
            </p>
          )}
        </div>
        {examScore !== null && score !== null && <ScoreSummary label={`${examScore}점 획득`} score={score} />}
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
        <Button disabled={hasBlankDocumentType(files) || invalid || !changed || isPending} onClick={handleSave}>
          {isPending ? "저장 중…" : "저장하기"}
        </Button>
      </ModalFooter>
    </>
  );
}
