import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { BookOpen, ClipboardList, LayoutDashboard, UserRound } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";

const ITEMS: NavItem[] = [
  { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { title: "Konsultasi Kulit", to: "/konsultasi", icon: ClipboardList },
  { title: "Profil Kulit", to: "/profil-kulit", icon: UserRound },
  { title: "Info Perawatan", to: "/info-perawatan", icon: BookOpen },
];

export const Route = createFileRoute("/_authenticated/_client")({
  beforeLoad: ({ context }) => {
    if (context.me.isAdmin) throw redirect({ to: "/admin" });
  },
  component: ClientLayout,
});

function ClientLayout() {
  const { me } = Route.useRouteContext();
  return (
    <AppShell me={me} items={ITEMS} label="Menu Pengguna">
      <Outlet />
    </AppShell>
  );
}
