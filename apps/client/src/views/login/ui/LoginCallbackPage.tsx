"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { ADMIN_ROLES, STUDENT_ROLES, completeDataGsmLogin } from "@repo/lib";

const REDIRECT_DELAY_MS = 2000;
// 환경변수를 깜빡해도 운영에서는 이동이 끊기지 않도록 운영 주소를 기본값으로 둔다.
const DEFAULT_ADMIN_URL = "https://admin.gsmc.io.kr";

export function LoginCallbackPage() {
  const router = useRouter();
  const handled = useRef(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    completeDataGsmLogin(window.location.search, STUDENT_ROLES).then((result) => {
      if (result.ok) {
        router.replace("/");
        return;
      }
      if (result.role && ADMIN_ROLES.includes(result.role)) {
        // 교사 계정이 학생용 도메인으로 들어온 경우: 안내 후 교사용 도메인으로 보낸다.
        toast.info("잘못 접속하셨습니다. 교사용 페이지로 이동합니다.");
        const adminLoginUrl = new URL("/login", process.env.NEXT_PUBLIC_ADMIN_URL ?? DEFAULT_ADMIN_URL).href;
        redirectTimer.current = setTimeout(() => window.location.replace(adminLoginUrl), REDIRECT_DELAY_MS);
        return;
      }
      toast.error(result.message);
      router.replace("/login");
    });
  }, [router]);

  // 안내 중 뒤로 가기 등으로 떠나면 예약된 이동을 취소한다.
  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-6">
      <p className="text-[14px] text-body">DataGSM 인증 정보를 확인하고 있어요...</p>
    </main>
  );
}
