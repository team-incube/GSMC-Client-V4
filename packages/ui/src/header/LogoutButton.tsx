import { LogoutIcon } from "../icons/LogoutIcon";

export function LogoutButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="로그아웃"
      className="flex size-9 shrink-0 items-center justify-center rounded-full text-strong transition-colors duration-200 hover:bg-line"
    >
      <LogoutIcon className="size-[19.65px] -scale-x-100" />
    </button>
  );
}
