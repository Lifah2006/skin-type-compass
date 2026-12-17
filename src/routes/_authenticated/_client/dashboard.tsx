import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ClipboardList, Sparkles } from "lucide-react";
import { Disclaimer, SkinBadge } from "@/components/brand";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { SkinTypeSummary } from "@/components/skin-result";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { myConsultationsQuery, skinTypesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/_client/dashboard")({
  head: () => pageHead("Dashboard", "Ringkasan jenis kulit, rekomendasi perawatan, dan riwayat konsultasi Anda."),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(skinTypesQuery),
      context.queryClient.ensureQueryData(myConsultationsQuery(context.me.id)),
    ]),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Dashboard,
});

function Dashboard() {
  const { me } = Route.useRouteContext();
  const { data: skinTypes } = useSuspenseQuery(skinTypesQuery);
  const { data: history } = useSuspenseQuery(myConsultationsQuery(me.id));
  const latest = history[0];
  const type = latest
    ? skinTypes.find((s) => s.id === latest.skin_type_id) ??
      skinTypes.find((s) => s.name === latest.skin_type_name)
    : undefined;
  const toneOf = (name: string) => skinTypes.find((s) => s.name === name)?.tone;

  return (
    <div className="space-y-6">
      <section className="bg-blush shadow-soft grid gap-4 rounded-3xl p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-8">
        <div className="min-w-0">
          <p className="text-sm text-accent-foreground">Halo, {me.name}</p>
          <h1 className="mt-1 font-display text-3xl md:text-4xl">
            {latest ? "Bagaimana kondisi kulitmu hari ini?" : "Yuk, kenali jenis kulitmu"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {latest
              ? `Jenis kulit terakhir: ${latest.skin_type_name}, tercatat ${formatDate(latest.created_at)}.`
              : "Kamu belum pernah konsultasi. Isi kuesioner singkat untuk melihat hasilnya."}
          </p>
        </div>
        <Button asChild size="lg">
          <Link to="/konsultasi">
            <ClipboardList className="size-4" />
            Mulai Konsultasi
          </Link>
        </Button>
      </section>

      {latest ? (
        <Card>
          <CardContent className="grid gap-3 p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Jenis kulit terakhir</p>
              <p className="mt-1 font-display text-2xl">{latest.skin_type_name}</p>
              {type?.label ? <p className="text-sm text-muted-foreground">{type.label}</p> : null}
            </div>
            <Button asChild variant="outline">
              <Link to="/profil-kulit">
                Lihat Profil Kulit
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {type ? (
        <SkinTypeSummary type={type} careLimit={3} />
      ) : (
        <Card>
          <CardContent className="flex items-start gap-3 p-6">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <p className="text-sm text-muted-foreground">
              Rekomendasi perawatan akan muncul di sini setelah kamu menyelesaikan konsultasi pertama.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Riwayat konsultasi terakhir</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada riwayat konsultasi.</p>
          ) : (
            <ul className="divide-y divide-border">
              {history.slice(0, 4).map((h) => (
                <li key={h.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="text-sm">{formatDate(h.created_at)}</span>
                  <SkinBadge name={h.skin_type_name} {...tone(toneOf(h.skin_type_name))} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Disclaimer />
    </div>
  );
}

function tone(value: number | undefined) {
  return value === undefined ? {} : { tone: value };
}
