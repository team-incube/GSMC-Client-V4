"use client";

import { useMyHomeroomQuery } from "@/entities/member";
import { HomeroomSetupModal } from "./HomeroomSetupModal";

// 입력 화면을 아직 본 적 없는 교사에게 로그인 후 한 번 띄운다.
export function HomeroomSetupPrompt() {
  const { data } = useMyHomeroomQuery();
  if (!data || data.prompted) return null;

  // 저장하거나 건너뛰면 prompted가 true로 바뀌어 사라지므로 닫기 요청은 무시한다.
  return <HomeroomSetupModal open isFirstPrompt onOpenChange={() => {}} />;
}
