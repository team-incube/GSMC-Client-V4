"use client";

import { useState } from "react";
import { useMyHomeroomQuery } from "@/entities/member";
import { toolbarButtonClassName } from "@/shared/ui";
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
        className={toolbarButtonClassName}
      >
        {homeroom ? `담임 ${homeroom.grade}학년 ${homeroom.classNumber}반` : "담임 학급 설정"}
      </button>
      {/* 열 때마다 새로 마운트해 현재 저장된 학급으로 선택을 초기화한다. */}
      {open && <HomeroomSetupModal open onOpenChange={setOpen} initialHomeroom={homeroom} />}
    </>
  );
}
