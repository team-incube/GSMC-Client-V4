"use client";

import { useCallback, useEffect, useRef } from "react";

// 안내를 보여준 뒤 다른 도메인으로 보낸다. 뒤로 가기 등으로 화면을 떠나면 예약된 이동을 취소한다.
export function useDelayedRedirect(delayMs = 2000) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  return useCallback(
    (url: string) => {
      // 요청이 끝나기 전에 화면을 떠났다면 cleanup이 이미 지나갔으므로 새로 예약하지 않는다.
      if (!isMounted.current) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => window.location.replace(url), delayMs);
    },
    [delayMs],
  );
}
