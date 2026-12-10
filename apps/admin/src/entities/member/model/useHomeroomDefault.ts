import { useState } from "react";
import { useMyHomeroomQuery } from "./queries";

// 담임 학급이 정해지거나 바뀌면 apply를 불러 화면의 필터를 그 반으로 맞춘다. 담임이 아니면 학년·반이 모두 null이다.
// apply는 렌더 중에 불리므로 같은 컴포넌트의 state만 바꿔야 한다.
export function useHomeroomDefault(apply: (homeroomClass: HomeroomClass) => void) {
  // 조회에 실패해도 화면은 기본값으로 쓸 수 있다.
  const { data, isPending } = useMyHomeroomQuery();
  const homeroom = data?.homeroom ?? null;
  const key = homeroom ? `${homeroom.grade}-${homeroom.classNumber}` : null;
  const homeroomClass: HomeroomClass = { grade: homeroom?.grade ?? null, classNumber: homeroom?.classNumber ?? null };
  const [appliedKey, setAppliedKey] = useState<string | null>(null);
  if (key !== appliedKey) {
    setAppliedKey(key);
    apply(homeroomClass);
  }
  return { homeroomClass, isHomeroomPending: isPending };
}

// 화면 필터에 그대로 펼쳐 넣는 학년·반
export type HomeroomClass = { grade: number | null; classNumber: number | null };
