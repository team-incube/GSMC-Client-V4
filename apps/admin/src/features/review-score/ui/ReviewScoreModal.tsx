"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import type { PendingScore } from "@/entities/score";
import { useReviewScoreMutation } from "../model/reviewScore";
import { SubmissionDetail } from "./SubmissionDetail";

const MAX_REASON_LENGTH = 500;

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

  const approve = () =>
    review.mutate(
      { scoreId: score.scoreId, decision: "approve" },
      {
        onSuccess: () => {
          toast.success("승인했어요.");
          close();
        },
        onError: () => toast.error("승인하지 못했어요. 다시 시도해 주세요."),
      },
    );

  const reject = () =>
    review.mutate(
      { scoreId: score.scoreId, decision: "reject", reason: trimmedReason },
      {
        onSuccess: () => {
          toast.success("반려했어요.");
          close();
        },
        onError: () => toast.error("반려하지 못했어요. 다시 시도해 주세요."),
      },
    );

  return (
    <Modal open={open} onOpenChange={(next) => !review.isPending && onOpenChange(next)}>
      <ModalHeader eyebrow="심사 요청" title={score.categoryName} />
      <ModalBody>
        <SubmissionDetail score={score} />

        {rejecting && (
          <div className="pt-5">
            <label
              htmlFor="rejection-reason"
              className="block pb-2 text-[11px] leading-[16.5px] font-semibold tracking-[0.08em] text-danger"
            >
              반려 사유 (필수)
            </label>
            <textarea
              id="rejection-reason"
              autoFocus
              maxLength={MAX_REASON_LENGTH}
              placeholder="반려 사유와 보완 방법을 함께 적어 주세요."
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="block h-[76.5px] w-full resize-none rounded-md border border-line bg-surface px-[13px] py-[9px] text-base text-body outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-faint focus:border-brand focus:shadow-[inset_0_0_0_1px_var(--brand)] md:text-[13px] md:leading-[19.5px]"
            />
          </div>
        )}
      </ModalBody>
      <ModalFooter>
        {rejecting ? (
          <>
            <Button variant="secondary" disabled={review.isPending} onClick={() => setRejecting(false)}>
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
