import { AuthGuard } from "@repo/lib";
import { HomeroomSetupPrompt } from "@/features/homeroom-setup";
import { HeaderWithLogout } from "@/features/logout";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <HeaderWithLogout />
      {children}
      <HomeroomSetupPrompt />
    </AuthGuard>
  );
}
