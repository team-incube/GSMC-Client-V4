import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import {
  SUBMISSION_STATUS_LABEL,
  type CertificationCategory,
  type CertificationSubmission,
} from "@/entities/certification";
import { getReplaceableSubmissions, replacesBySubType } from "../model/replace";
import { canEditSubmission } from "./ScoreEditModal";

type ResubmitConfirmModalProps = {
  category: CertificationCategory;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // 확인하면 제출 모달을 연다.
  onConfirm: () => void;
  // 넘기면 심사중인 신청을 바로 수정하는 버튼을 보여 준다.
  onEdit?: (submission: CertificationSubmission) => void;
};

export function ResubmitConfirmModal({ category, open, onOpenChange, onConfirm, onEdit }: ResubmitConfirmModalProps) {
  const replaceable = getReplaceableSubmissions(category);
  const bySubType = replacesBySubType(category);
  // 교체될 신청이 하나이고 수정할 수 있으면 수정으로 안내한다. 공인점수는 종류마다 따로라 제외한다.
  const editTarget =
    !bySubType && replaceable.length === 1 && canEditSubmission(replaceable[0]!) ? replaceable[0] : undefined;

  return (
    <Modal open={open} onOpenChange={onOpenChange} size="md">
      <ModalHeader compact title="기존 신청이 교체됩니다" />
      <ModalBody className="flex flex-col gap-3">
        <p className="text-[14px] leading-[21px] text-body">
          {bySubType
            ? "같은 시험 종류로 다시 제출하면 아래 신청의 내용과 증빙 파일이 새 내용으로 바뀌고, 이전 내용은 되돌릴 수 없습니다."
            : "다시 제출하면 아래 신청의 내용과 증빙 파일이 새 내용으로 바뀌고, 이전 내용은 되돌릴 수 없습니다."}
        </p>
        <ul className="divide-y divide-line rounded-md border border-line bg-page px-3">
          {replaceable.map((submission) => (
            <li key={submission.id} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-[12px] leading-[18px] font-medium text-strong">{submission.title}</p>
                {submission.fileName && (
                  <p className="truncate text-[11px] leading-[16.5px] text-faint">{submission.fileName}</p>
                )}
              </div>
              <span className="shrink-0 text-[11px] leading-[16.5px] font-medium text-soft">
                {SUBMISSION_STATUS_LABEL[submission.status]}
              </span>
            </li>
          ))}
        </ul>
        {editTarget && onEdit && (
          <p className="text-[12px] leading-[18px] text-soft">
            심사중인 신청은 수정으로 일부 내용만 바꿀 수도 있습니다.
          </p>
        )}
      </ModalBody>
      <ModalFooter compact>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          취소
        </Button>
        {editTarget && onEdit && (
          <Button variant="secondary" onClick={() => onEdit(editTarget)}>
            기존 신청 수정
          </Button>
        )}
        <Button onClick={onConfirm}>{bySubType ? "계속 제출" : "교체해서 제출"}</Button>
      </ModalFooter>
    </Modal>
  );
}
