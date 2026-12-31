"use client";

import { useState } from "react";
import { toast } from "sonner";
import { toKstDateTime } from "@repo/lib";
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import type { ReviewDecision, ReviewedScore } from "@/entities/score";
import { SCORE_STATUS_CLASS, SCORE_STATUS_LABEL } from "@/shared/config";
import { getConflictMessage } from "../lib/getConflictMessage";
import { useCancelReviewMutation } from "../model/cancelReview";
import { ReasonField } from "./ReasonField";
import { Section, SubmissionDetail } from "./SubmissionDetail";

type ReviewedScoreModalProps = {
  score: ReviewedScore;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const CANCEL_COPY: Record<ReviewDecision, { action: string; done: string; failed: string; notice: string }> = {
  APPROVED: {
    action: "승인 취소",
    done: "승인을 취소했어요. 대기 탭에서 다시 심사할 수 있어요.",
    failed: "승인을 취소하지 못했어요. 다시 시도해 주세요.",
    notice: "심사 대기로 돌아가고 학생의 인정 점수가 바뀔 수 있어요. 취소 사유는 학생에게 알림으로 전달돼요.",
  },
  REJECTED: {
    action: "반려 취소",
    done: "반려를 취소했어요. 대기 탭에서 다시 심사할 수 있어요.",
    failed: "반려를 취소하지 못했어요. 다시 시도해 주세요.",
    notice: "심사 대기로 돌아가고 반려 사례 기록은 남아요. 취소 사유는 학생에게 알림으로 전달돼요.",
  },
};

export function ReviewedScoreModal({ score, open, onOpenChange }: ReviewedScoreModalProps) {
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const { mutate, isPending } = useCancelReviewMutation();
  const trimmedReason = reason.trim();
  const copy = CANCEL_COPY[score.status];

  const close = () => onOpenChange(false);

  // 사유가 남아 있으면 취소 버튼을 두 번 눌렀을 때 확인 버튼까지 눌린다.
  const goBack = () => {
    setCancelling(false);
    setReason("");
  };

  const cancelReview = () =>
    mutate(
      { scoreId: score.scoreId, status: score.status, version: score.version, reason: trimmedReason },
      {
        onSuccess: () => {
          toast.success(copy.done);
          close();
        },
        onError: (error) => {
          const conflictMessage = getConflictMessage(error);
          toast.error(conflictMessage ?? copy.failed);
          if (conflictMessage) close();
        },
      },
    );

  return (
    <Modal open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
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

        {cancelling && (
          <ReasonField
            label="취소 사유"
            placeholder="학생이 알 수 있게 취소한 이유를 적어 주세요."
            value={reason}
            onChange={setReason}
            description={copy.notice}
          />
        )}
      </ModalBody>
      <ModalFooter>
        {cancelling ? (
          <>
            <Button variant="secondary" disabled={isPending} onClick={goBack}>
              돌아가기
            </Button>
            <Button variant="danger" disabled={!trimmedReason || isPending} onClick={cancelReview}>
              {copy.action} 확인
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={close}>
              닫기
            </Button>
            <Button variant="danger" onClick={() => setCancelling(true)}>
              {copy.action}
            </Button>
          </>
        )}
      </ModalFooter>
    </Modal>
  );
}
