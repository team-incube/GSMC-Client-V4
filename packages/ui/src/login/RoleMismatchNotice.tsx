"use client";

import { Button } from "../button/Button";

type RoleMismatchNoticeProps = {
  // 지금 보고 있는 페이지의 이름(예: 교사용)
  hereLabel: string;
  // 이 계정이 가야 할 페이지의 이름과 주소(예: 학생용)
  otherLabel: string;
  otherUrl: string;
  // 이 앱에서 다시 로그인을 시작할 주소. 지금 주소는 콜백이라 새로고침으로는 다시 시도할 수 없다.
  retryUrl: string;
  // DataGSM 주소. 로그인을 시작한 적이 없어 모르면 null이고, 그때는 링크만 빠진다.
  dataGsmUrl: string | null;
};

const linkClassName = "font-medium text-brand hover:underline";

export function RoleMismatchNotice({ hereLabel, otherLabel, otherUrl, retryUrl, dataGsmUrl }: RoleMismatchNoticeProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-6">
      <div className="flex w-full max-w-[360px] flex-col items-center gap-5 text-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-[18px] leading-[27px] font-semibold text-strong">{otherLabel} 계정으로 로그인되었어요</h1>
          <p className="text-[13px] leading-[19.5px] break-keep text-body">
            여기는 {hereLabel} 페이지예요. {otherLabel} 페이지로 이동할 수 있어요.
          </p>
        </div>

        <Button onClick={() => window.location.replace(otherUrl)}>{otherLabel} 페이지로 이동</Button>

        <p className="text-[12px] leading-[18px] break-keep text-soft">
          다른 계정으로 쓰려면 DataGSM에서 로그아웃한 뒤{" "}
          <a href={retryUrl} className={linkClassName}>
            다시 로그인
          </a>
          해 주세요.
          {dataGsmUrl && (
            <>
              {" "}
              <a href={dataGsmUrl} target="_blank" rel="noreferrer noopener" className={linkClassName}>
                DataGSM으로 이동
              </a>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
