import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { ClipboardList, Droplets, LayoutDashboard, Users } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";

const ITEMS: NavItem[] = [
  { title: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { title: "Pengguna", to: "/admin/pengguna", icon: Users },
  { title: "Jenis Kulit", to: "/admin/jenis-kulit", icon: Droplets },
  { title: "Catatan Konsultasi", to: "/admin/konsultasi", icon: ClipboardList },
];

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: ({ context }) => {
    if (!context.me.isAdmin) throw redirect({ to: "/dashboard" });
  },
  component: AdminLayout,
});

function AdminLayout() {
  const { me } = Route.useRouteContext();
  return (
    <AppShell me={me} items={ITEMS} label="Menu Admin">
      <Outlet />
    </AppShell>
  );
}
