"use client";

import type { ButtonHTMLAttributes } from "react";
import { ResetIcon } from "../icons/ResetIcon";

export function FilterResetButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`flex items-center gap-1.5 text-[13px] font-medium text-branddark hover:underline disabled:text-faint disabled:no-underline ${className ?? ""}`}
      {...props}
    >
      <ResetIcon aria-hidden="true" className="size-3.5" />
      필터 초기화
    </button>
  );
}
