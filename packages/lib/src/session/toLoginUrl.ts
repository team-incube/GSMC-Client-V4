// 환경변수가 `admin.gsmc.io.kr`처럼 스킴 없이 잘못 들어와도 이동이 끊기지 않도록, 파싱에 실패하면 fallback 주소의 /login을 쓴다.
export function toLoginUrl(base: string | undefined, fallback: string): string {
  try {
    return new URL("/login", base ?? fallback).href;
  } catch {
    return new URL("/login", fallback).href;
  }
}
