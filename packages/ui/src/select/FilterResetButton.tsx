"use client";

import type { ButtonHTMLAttributes } from "react";

export function FilterResetButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`flex items-center gap-1.5 text-[13px] font-medium text-branddark hover:underline ${className ?? ""}`}
      {...props}
    >
      <span aria-hidden="true">↻</span>
      필터 초기화
    </button>
  );
}
