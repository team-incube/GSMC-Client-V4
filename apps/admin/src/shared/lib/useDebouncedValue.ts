import { useEffect, useState } from "react";

// 입력이 멈춘 뒤의 값만 돌려준다. 입력값이 서버 요청 조건일 때 글자마다 요청하지 않게 한다.
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
