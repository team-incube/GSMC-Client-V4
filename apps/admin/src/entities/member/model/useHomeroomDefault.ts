import { useState } from "react";
import { useMyHomeroomQuery } from "./queries";
import type { Homeroom } from "./types";

// 담임 학급이 정해지거나 바뀌면 apply를 불러 화면의 필터를 그 반으로 맞춘다. null은 담임이 아닌 것으로 바뀐 경우다.
// apply는 렌더 중에 불리므로 같은 컴포넌트의 state만 바꿔야 한다.
export function useHomeroomDefault(apply: (homeroom: Homeroom | null) => void) {
  // 조회에 실패해도 화면은 기본값으로 쓸 수 있다.
  const { data, isPending } = useMyHomeroomQuery();
  const homeroom = data?.homeroom ?? null;
  const key = homeroom ? `${homeroom.grade}-${homeroom.classNumber}` : null;
  const [appliedKey, setAppliedKey] = useState<string | null>(null);
  if (key !== appliedKey) {
    setAppliedKey(key);
    apply(homeroom);
  }
  return { homeroom, isHomeroomPending: isPending };
}
