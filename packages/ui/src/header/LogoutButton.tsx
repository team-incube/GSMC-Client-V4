import type { MouseEvent } from "react";
import { LogoutIcon } from "../icons/LogoutIcon";

type LogoutButtonProps = {
  // icon: 데스크톱 헤더의 아이콘 버튼, text: 모바일 메뉴의 텍스트 버튼
  appearance?: "icon" | "text";
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
};

export function LogoutButton({ appearance = "text", onClick }: LogoutButtonProps) {
  if (appearance === "icon") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label="로그아웃"
        title="로그아웃"
        className="flex size-9 shrink-0 items-center justify-center rounded-md text-strong transition-colors duration-200 hover:bg-line"
      >
        <LogoutIcon className="size-[18px]" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="text-body-1 font-semibold flex h-10 shrink-0 items-center justify-center rounded-md px-3 text-body transition-colors duration-200 hover:bg-line"
    >
      로그아웃
    </button>
  );
}
