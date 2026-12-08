"use client";

import { useState } from "react";
import { useMyHomeroomQuery } from "@/entities/member";
import { HomeroomSetupModal } from "./HomeroomSetupModal";

// 담임 학급을 나중에 바꾸는 진입점
export function HomeroomSettingButton() {
  const [open, setOpen] = useState(false);
  const { data } = useMyHomeroomQuery();
  const homeroom = data?.homeroom;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 shrink-0 items-center rounded-md border border-line bg-surface px-4 text-[13px] leading-[19.5px] font-medium text-body transition-colors duration-200 hover:bg-wash focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
      >
        {homeroom ? `담임 ${homeroom.grade}학년 ${homeroom.classNumber}반` : "담임 학급 설정"}
      </button>
      {/* 열 때마다 새로 마운트해 현재 저장된 학급으로 선택을 초기화한다. */}
      {open && <HomeroomSetupModal open onOpenChange={setOpen} initialHomeroom={homeroom} />}
    </>
  );
}
