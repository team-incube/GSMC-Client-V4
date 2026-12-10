"use client";

import { useRef, useState } from "react";
import { Logo } from "./Logo";
import { LogoutConfirmModal } from "./LogoutConfirmModal";
import { NavLink } from "./NavLink";
import { NotificationButton } from "./NotificationButton";
import { NotificationMenu, type NotificationMenuProps } from "./NotificationMenu";
import { ThemeToggle } from "./ThemeToggle";
import { LogoutButton } from "./LogoutButton";
import { MobileMenu } from "./MobileMenu";

type NavItem = { label: string; href: string };

const CLIENT_NAV_ITEMS: NavItem[] = [
  { label: "메인", href: "/" },
  { label: "인증제란?", href: "/certification" },
  { label: "FAQ", href: "/faq" },
  { label: "프로젝트", href: "/projects" },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: "메인", href: "/" },
  { label: "인증제란?", href: "/certification" },
  { label: "FAQ", href: "/faq" },
  { label: "학생", href: "/students" },
  { label: "순위", href: "/ranking" },
  { label: "반려 사례", href: "/rejection-cases" },
  { label: "서류", href: "/documents" },
];

type HeaderProps = {
  isAdmin?: boolean;
  // 넘기면 알림 메뉴를 열 수 있고, 없으면 알림 버튼만 보인다.
  notification?: NotificationMenuProps;
  onLogout: () => void | Promise<void>;
};

export function Header({ isAdmin = false, notification, onLogout }: HeaderProps) {
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : CLIENT_NAV_ITEMS;
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const requestLogout = (opener: HTMLElement | null) => {
    returnFocusRef.current = opener;
    setIsLogoutConfirmOpen(true);
  };

  return (
    <header data-site-header className="sticky top-0 z-header w-full border-b border-line bg-page">
      <div className="mx-auto grid h-14 w-full max-w-[1920px] grid-cols-[1fr_auto_1fr] items-center px-6 lg:px-16">
        <Logo />
        <nav className="hidden items-center gap-0.5 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
        </nav>
        <div className="col-start-3 flex items-center justify-self-end gap-2">
          {notification ? <NotificationMenu {...notification} /> : <NotificationButton />}
          <ThemeToggle />
          <div className="hidden md:block">
            <LogoutButton appearance="icon" onClick={(event) => requestLogout(event.currentTarget)} />
          </div>
          <MobileMenu items={navItems} onLogout={requestLogout} />
        </div>
      </div>
      <LogoutConfirmModal
        open={isLogoutConfirmOpen}
        onOpenChange={setIsLogoutConfirmOpen}
        returnFocusRef={returnFocusRef}
        onConfirm={async () => {
          await onLogout();
          setIsLogoutConfirmOpen(false);
        }}
      />
    </header>
  );
}
