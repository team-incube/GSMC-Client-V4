"use client";

import { useState, type RefObject } from "react";
import { Button } from "../button/Button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "../modal/Modal";

type LogoutConfirmModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // 끝날 때까지 모달을 열어 두고 버튼을 막는다. 성공하면 보통 로그인 화면으로 이동한다.
  onConfirm: () => void | Promise<void>;
  // 모달을 연 요소. 닫힐 때 포커스를 여기로 되돌린다.
  returnFocusRef?: RefObject<HTMLElement | null>;
};

export function LogoutConfirmModal({ open, onOpenChange, onConfirm, returnFocusRef }: LogoutConfirmModalProps) {
  const [isPending, setIsPending] = useState(false);

  const handleConfirm = async () => {
    setIsPending(true);
    try {
      await onConfirm();
    } finally {
      setIsPending(false);
    }
  };

  // 진행 중에는 Esc·바깥 클릭·X로 닫히지 않게 한다.
  const handleOpenChange = (next: boolean) => {
    if (!isPending) onOpenChange(next);
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      size="sm"
      onCloseAutoFocus={(event) => {
        const target = returnFocusRef?.current;
        if (!target?.isConnected) return;
        event.preventDefault();
        target.focus();
      }}
    >
      <ModalHeader compact title="로그아웃" />
      <ModalBody>
        <p className="text-[14px] leading-[21px] text-body">정말 로그아웃하시겠어요?</p>
      </ModalBody>
      <ModalFooter compact>
        <Button variant="secondary" disabled={isPending} onClick={() => onOpenChange(false)}>
          취소
        </Button>
        <Button variant="danger" disabled={isPending} onClick={handleConfirm}>
          로그아웃
        </Button>
      </ModalFooter>
    </Modal>
  );
}
