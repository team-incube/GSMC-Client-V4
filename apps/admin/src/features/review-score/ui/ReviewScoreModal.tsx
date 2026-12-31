"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import type { PendingScore } from "@/entities/score";
import { getConflictMessage } from "../lib/getConflictMessage";
import { useReviewScoreMutation } from "../model/reviewScore";
import { ReasonField } from "./ReasonField";
import { SubmissionDetail } from "./SubmissionDetail";

type ReviewScoreModalProps = {
  score: PendingScore;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ReviewScoreModal({ score, open, onOpenChange }: ReviewScoreModalProps) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const review = useReviewScoreMutation();
  const trimmedReason = reason.trim();

  const close = () => onOpenChange(false);

  // 사유가 남아 있으면 반려 버튼을 두 번 눌렀을 때 확인 버튼까지 눌린다.
  const goBack = () => {
    setRejecting(false);
    setReason("");
  };

  const handleError = (error: unknown, fallback: string) => {
    const conflictMessage = getConflictMessage(error);
    toast.error(conflictMessage ?? fallback);
    if (conflictMessage) close();
  };

  const approve = () =>
    review.mutate(
      { scoreId: score.scoreId, version: score.version, decision: "approve" },
      {
        onSuccess: () => {
          toast.success("승인했어요.");
          close();
        },
        onError: (error) => handleError(error, "승인하지 못했어요. 다시 시도해 주세요."),
      },
    );

  const reject = () =>
    review.mutate(
      { scoreId: score.scoreId, version: score.version, decision: "reject", reason: trimmedReason },
      {
        onSuccess: () => {
          toast.success("반려했어요.");
          close();
        },
        onError: (error) => handleError(error, "반려하지 못했어요. 다시 시도해 주세요."),
      },
    );

  return (
    <Modal open={open} onOpenChange={(next) => !review.isPending && onOpenChange(next)}>
      <ModalHeader eyebrow="심사 요청" title={score.categoryName} />
      <ModalBody>
        <SubmissionDetail score={score} />

        {rejecting && (
          <ReasonField
            label="반려 사유"
            placeholder="반려 사유와 보완 방법을 함께 적어 주세요."
            value={reason}
            onChange={setReason}
          />
        )}
      </ModalBody>
      <ModalFooter>
        {rejecting ? (
          <>
            <Button variant="secondary" disabled={review.isPending} onClick={goBack}>
              취소
            </Button>
            <Button variant="danger" disabled={!trimmedReason || review.isPending} onClick={reject}>
              반려 확인
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" className="flex-none!" disabled={review.isPending} onClick={close}>
              닫기
            </Button>
            <Button variant="danger" disabled={review.isPending} onClick={() => setRejecting(true)}>
              반려
            </Button>
            <Button disabled={review.isPending} onClick={approve}>
              승인
            </Button>
          </>
        )}
      </ModalFooter>
    </Modal>
  );
}
