import type { Metadata } from "next";
import "./globals.css";
import { themeInitScript } from "@repo/ui/theme-script";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "GSMC",
  description:
    "GSMC는 광주소프트웨어마이스터고 학생을 위한 인증제 서비스입니다. 인증 점수를 신청하고 현황을 확인하세요."
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
