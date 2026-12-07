"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { ADMIN_ROLES, STUDENT_ROLES, completeDataGsmLogin, useDelayedRedirect } from "@repo/lib";

// 환경변수를 깜빡해도 운영에서는 이동이 끊기지 않도록 운영 주소를 기본값으로 둔다.
const DEFAULT_ADMIN_URL = "https://admin.gsmc.io.kr";

export function LoginCallbackPage() {
  const router = useRouter();
  const handled = useRef(false);
  const redirect = useDelayedRedirect();

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    completeDataGsmLogin(window.location.search, STUDENT_ROLES).then((result) => {
      if (result.ok) {
        router.replace("/");
        return;
      }
      // 교사 계정이 학생용 도메인으로 들어온 경우(서버가 403으로 거절했거나 교사 역할 토큰을 받은 경우).
      if (result.forbidden || (result.role && ADMIN_ROLES.includes(result.role))) {
        toast.info("잘못 접속하셨습니다. 교사용 페이지로 이동합니다.");
        redirect(new URL("/login", process.env.NEXT_PUBLIC_ADMIN_URL ?? DEFAULT_ADMIN_URL).href);
        return;
      }
      toast.error(result.message);
      router.replace("/login");
    });
  }, [router, redirect]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-6">
      <p className="text-[14px] text-body">DataGSM 인증 정보를 확인하고 있어요...</p>
    </main>
  );
}
