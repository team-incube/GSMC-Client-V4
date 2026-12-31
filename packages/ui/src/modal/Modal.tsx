"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { type HTMLAttributes, type ReactNode, useRef } from "react";
import { CloseIcon } from "../icons/CloseIcon";

type ModalSize = "sm" | "md";

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size?: ModalSize;
  // 닫히면 모달을 연 요소로 포커스가 돌아간다. 다른 곳으로 보내려면 event.preventDefault()를 부르고 직접 옮긴다.
  onCloseAutoFocus?: (event: Event) => void;
  // 바깥을 눌러 닫히지 않게 하려면 event.preventDefault()를 부른다.
  onInteractOutside?: (event: Event) => void;
  children: ReactNode;
};

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "w-[384px]",
  md: "w-[448px]",
};

// 모달에서 다음 모달로 바로 넘어가면 누른 버튼이 사라지므로, 처음 연 요소를 이어받도록 컴포넌트 밖에 둔다.
let lastOpener: HTMLElement | null = null;

export function Modal({ open, onOpenChange, size = "md", onCloseAutoFocus, onInteractOutside, children }: ModalProps) {
  const openerRef = useRef<HTMLElement | null>(null);

  const rememberOpener = () => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body) lastOpener = active;
    openerRef.current = lastOpener;
  };

  const returnFocus = (event: Event) => {
    lastOpener = null;
    onCloseAutoFocus?.(event);
    // 다음 모달이 이미 포커스를 가져갔으면 그대로 둔다.
    if (event.defaultPrevented || document.activeElement !== document.body) return;
    openerRef.current?.focus();
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-modal bg-scrim" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={rememberOpener}
          onCloseAutoFocus={returnFocus}
          onInteractOutside={onInteractOutside}
          className={`fixed top-1/2 left-1/2 z-modal flex max-h-[calc(100dvh-4rem)] ${SIZE_CLASSES[size]} max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xl`}
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type ModalHeaderProps = {
  // true면 아래 구분선과 하단 패딩을 없앤 간결한 헤더가 된다.
  compact?: boolean;
  title: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  metaSub?: ReactNode;
};

export function ModalHeader({ compact = false, title, eyebrow, subtitle, meta, metaSub }: ModalHeaderProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-between gap-4 px-6 ${
        compact ? "pt-5" : "border-b border-line py-5"
      }`}
    >
      <div className="flex flex-col gap-1">
        {eyebrow && <span className="text-[12px] leading-[17px] text-faint">{eyebrow}</span>}
        <Dialog.Title className="text-[16px] leading-6 font-semibold text-strong">
          {title}
        </Dialog.Title>
        {subtitle && <span className="text-[12px] leading-[18px] text-soft">{subtitle}</span>}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {(meta || metaSub) && (
          <div className="flex flex-col items-end text-right">
            {meta && <span className="text-[12px] leading-[18px] tracking-[0.08em] text-soft">{meta}</span>}
            {metaSub && <span className="text-[11px] leading-[16.5px] text-faint">{metaSub}</span>}
          </div>
        )}
        <Dialog.Close
          aria-label="닫기"
          className="-mr-1.5 flex size-8 items-center justify-center rounded-md text-faint transition-colors hover:bg-wash hover:text-body focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
        >
          <CloseIcon className="size-[18px]" />
        </Dialog.Close>
      </div>
    </div>
  );
}

type ModalBodyProps = {
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

export function ModalBody({ children, className, ...props }: ModalBodyProps) {
  return (
    <div className={`flex-1 overflow-y-auto px-6 py-5 ${className ?? ""}`} {...props}>
      {children}
    </div>
  );
}

type ModalFooterProps = {
  // true면 위 구분선 없이 하단 패딩만 둔 간결한 푸터가 된다.
  compact?: boolean;
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

export function ModalFooter({ compact = false, children, className, ...props }: ModalFooterProps) {
  return (
    <div
      className={`flex shrink-0 gap-2 px-6 [&>*]:flex-1 ${compact ? "pb-5" : "border-t border-line py-4"} ${className ?? ""}`}
      {...props}
    >
      {children}
    </div>
  );
}
