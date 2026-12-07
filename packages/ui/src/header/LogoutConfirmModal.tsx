"use client";

import { Button } from "../button/Button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "../modal/Modal";

type LogoutConfirmModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function LogoutConfirmModal({ open, onOpenChange, onConfirm }: LogoutConfirmModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} size="sm">
      <ModalHeader divider={false} title="로그아웃" />
      <ModalBody>
        <p className="text-[14px] leading-[21px] text-body">정말 로그아웃하시겠어요?</p>
      </ModalBody>
      <ModalFooter divider={false}>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          취소
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          로그아웃
        </Button>
      </ModalFooter>
    </Modal>
  );
}
