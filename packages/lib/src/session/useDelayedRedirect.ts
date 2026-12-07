"use client";

import { useCallback, useEffect, useRef } from "react";

// 안내를 보여준 뒤 다른 도메인으로 보낸다. 뒤로 가기 등으로 화면을 떠나면 예약된 이동을 취소한다.
export function useDelayedRedirect(delayMs = 2000) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return useCallback(
    (url: string) => {
      timer.current = setTimeout(() => window.location.replace(url), delayMs);
    },
    [delayMs],
  );
}
