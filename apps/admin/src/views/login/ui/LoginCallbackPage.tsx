"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ADMIN_ROLES, STUDENT_ROLES, completeDataGsmLogin, getDataGsmOrigin, toLoginUrl } from "@repo/lib";
import { RoleMismatchNotice } from "@repo/ui";

// 환경변수를 깜빡해도 운영에서는 이동이 끊기지 않도록 운영 주소를 기본값으로 둔다.
const DEFAULT_CLIENT_URL = "https://gsmc.io.kr";

export function LoginCallbackPage() {
  const router = useRouter();
  const handled = useRef(false);
  const [mismatched, setMismatched] = useState(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    completeDataGsmLogin(window.location.search, ADMIN_ROLES).then((result) => {
      if (result.ok) {
        router.replace("/");
        return;
      }
      // 학생 계정이 교사용 도메인으로 들어온 경우(서버가 403으로 거절했거나 학생 역할 토큰을 받은 경우).
      // 바로 보내지 않고 안내를 띄운다. DataGSM 세션이 남아 있으면 그쪽에서도 같은 계정으로 다시 들어오기 때문이다.
      if (result.forbidden || (result.role && STUDENT_ROLES.includes(result.role))) {
        setMismatched(true);
        return;
      }
      toast.error(result.message);
      router.replace("/login");
    });
  }, [router]);

  if (mismatched) {
    return (
      <RoleMismatchNotice
        hereLabel="교사용"
        otherLabel="학생용"
        otherUrl={toLoginUrl(process.env.NEXT_PUBLIC_CLIENT_URL, DEFAULT_CLIENT_URL)}
        retryUrl="/login"
        dataGsmUrl={getDataGsmOrigin()}
      />
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-6">
      <p className="text-[14px] text-body">DataGSM 인증 정보를 확인하고 있어요...</p>
    </main>
  );
}
