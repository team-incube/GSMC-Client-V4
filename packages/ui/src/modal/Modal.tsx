"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { HTMLAttributes, ReactNode } from "react";
import { CloseIcon } from "../icons/CloseIcon";

type ModalSize = "sm" | "md";

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size?: ModalSize;
  children: ReactNode;
};

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "w-[384px]",
  md: "w-[448px]",
};

export function Modal({ open, onOpenChange, size = "md", children }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim" />
        <Dialog.Content
          aria-describedby={undefined}
          className={`fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-4rem)] ${SIZE_CLASSES[size]} max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xl`}
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type ModalHeaderProps = {
  // false면 아래 구분선과 하단 패딩을 없앤 간결한 헤더가 된다.
  divider?: boolean;
  title: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  metaSub?: ReactNode;
};

export function ModalHeader({ divider = true, title, eyebrow, subtitle, meta, metaSub }: ModalHeaderProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-between gap-4 px-6 ${
        divider ? "border-b border-line py-5" : "pt-5"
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
  // false면 위 구분선 없이 하단 패딩만 둔 간결한 푸터가 된다.
  divider?: boolean;
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

export function ModalFooter({ divider = true, children, className, ...props }: ModalFooterProps) {
  return (
    <div
      className={`flex shrink-0 gap-2 px-6 [&>*]:flex-1 ${divider ? "border-t border-line py-4" : "pb-5"} ${className ?? ""}`}
      {...props}
    >
      {children}
    </div>
  );
}
