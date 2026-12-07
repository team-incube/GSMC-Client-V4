"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { completeDataGsmLogin } from "@repo/lib";

export function LoginCallbackPage() {
  const router = useRouter();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    completeDataGsmLogin(window.location.search, ["STUDENT"]).then((result) => {
      if (result.ok) {
        router.replace("/");
        return;
      }
      if (result.roleDenied) {
        // 교사 계정이 학생용 도메인으로 들어온 경우: 안내 후 교사용 도메인으로 보낸다.
        toast.error("잘못 접속하셨습니다. 교사용 페이지로 이동합니다.");
        setTimeout(() => window.location.replace(process.env.NEXT_PUBLIC_ADMIN_URL ?? "/login"), 2000);
        return;
      }
      toast.error(result.message);
      router.replace("/login");
    });
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-6">
      <p className="text-[14px] text-body">DataGSM 인증 정보를 확인하고 있어요...</p>
    </main>
  );
}
