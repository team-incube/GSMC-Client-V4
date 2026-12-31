"use client";

import { toKstDateTime } from "@repo/lib";
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import type { ReviewedScore } from "@/entities/score";
import { SCORE_STATUS_CLASS, SCORE_STATUS_LABEL } from "@/shared/config";
import { Section, SubmissionDetail } from "./SubmissionDetail";

type ReviewedScoreModalProps = {
  score: ReviewedScore;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ReviewedScoreModal({ score, open, onOpenChange }: ReviewedScoreModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalHeader eyebrow="심사 완료" title={score.categoryName} />
      <ModalBody>
        <SubmissionDetail score={score} />

        <Section label="심사 결과">
          <div className="rounded-lg bg-wash px-4 py-3 text-[13px]">
            <p className={`leading-[19.5px] font-semibold ${SCORE_STATUS_CLASS[score.status]}`}>
              {SCORE_STATUS_LABEL[score.status]}
              {score.reviewedAt && (
                <time dateTime={score.reviewedAt} className="pl-2 text-[12px] font-normal text-soft">
                  {toKstDateTime(score.reviewedAt)}
                </time>
              )}
            </p>
            {score.rejectionReason && (
              <p className="pt-1 leading-[22px] break-words whitespace-pre-wrap text-body">{score.rejectionReason}</p>
            )}
          </div>
        </Section>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          닫기
        </Button>
      </ModalFooter>
    </Modal>
  );
}
