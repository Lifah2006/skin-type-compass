import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ClipboardList, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader, SkinBadge } from "@/components/brand";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, toneColor } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { adminStatsQuery, skinTypesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => pageHead("Dashboard Admin", "Ringkasan pengguna, konsultasi, dan distribusi jenis kulit di BeautyShelf."),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(adminStatsQuery),
      context.queryClient.ensureQueryData(skinTypesQuery),
    ]),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: stats } = useSuspenseQuery(adminStatsQuery);
  const { data: skinTypes } = useSuspenseQuery(skinTypesQuery);
  const countOf = (name: string) => stats.distribution.find((d) => d.name === name)?.count ?? 0;
  const known = skinTypes.map((s) => ({ name: s.name, count: countOf(s.name), tone: s.tone }));
  const others = stats.distribution
    .filter((d) => !skinTypes.some((s) => s.name === d.name))
    .map((d, i) => ({ name: d.name, count: d.count, tone: i + 1 }));
  const chart = [...known, ...others];

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard Admin" description="Ringkasan data aplikasi BeautyShelf." />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Users className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Total pengguna terdaftar</p>
              <p className="font-display text-3xl" data-testid="total-users">{stats.totalUsers}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <ClipboardList className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Total konsultasi</p>
              <p className="font-display text-3xl" data-testid="total-consultations">{stats.totalConsultations}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {chart.map((c) => (
          <Card key={c.name}>
            <CardContent className="p-4">
              <span className="block size-2.5 rounded-full" style={{ backgroundColor: toneColor(c.tone) }} />
              <p className="mt-2 text-xs text-muted-foreground">{c.name}</p>
              <p className="font-display text-2xl">{c.count}</p>
              <p className="text-xs text-muted-foreground">pengguna</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-display text-xl">Distribusi jenis kulit pengguna</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} interval={0} tickFormatter={(v: string) => v.replace(" Skin", "")} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                  <Tooltip
                    cursor={{ fill: "var(--muted)" }}
                    formatter={(value) => [`${String(value)} pengguna`, "Jumlah"]}
                    contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }}
                  />
                  <Bar dataKey="count" radius={[10, 10, 0, 0]} isAnimationActive={false}>
                    {chart.map((c) => (
                      <Cell key={c.name} fill={toneColor(c.tone)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="font-display text-xl">Konsultasi terbaru</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/konsultasi">Lihat semua</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {stats.recent.map((r) => {
                const t = skinTypes.find((s) => s.name === r.skin_type_name)?.tone;
                return (
                  <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{r.user_name}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(r.created_at)}</p>
                    </div>
                    <SkinBadge name={r.skin_type_name} {...(t === undefined ? {} : { tone: t })} />
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
