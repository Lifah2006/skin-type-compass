import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";
import { Disclaimer, PageHeader, SkinBadge } from "@/components/brand";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { SkinTypeSummary } from "@/components/skin-result";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, toneColor } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { myConsultationsQuery, skinTypesQuery } from "@/lib/queries";
import { SKIN_KEYS, SKIN_NAMES } from "@/lib/quiz";

export const Route = createFileRoute("/_authenticated/_client/profil-kulit")({
  head: () => pageHead("Profil Kulit", "Jenis kulit Anda, karakteristiknya, dan riwayat perubahan hasil konsultasi."),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(skinTypesQuery),
      context.queryClient.ensureQueryData(myConsultationsQuery(context.me.id)),
    ]),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: ProfilKulit,
});

function ProfilKulit() {
  const { me } = Route.useRouteContext();
  const { data: skinTypes } = useSuspenseQuery(skinTypesQuery);
  const { data: history } = useSuspenseQuery(myConsultationsQuery(me.id));
  const latest = history[0];
  const retake = (
    <Button asChild>
      <Link to="/konsultasi">
        <RotateCcw className="size-4" />
        {latest ? "Konsultasi Ulang" : "Mulai Konsultasi"}
      </Link>
    </Button>
  );

  if (!latest) {
    return (
      <div>
        <PageHeader title="Profil Kulit" description="Profil akan terisi setelah konsultasi pertamamu.">
          {retake}
        </PageHeader>
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            Belum ada hasil konsultasi. Isi kuesioner untuk mengetahui jenis kulitmu.
          </CardContent>
        </Card>
      </div>
    );
  }

  const type =
    skinTypes.find((s) => s.id === latest.skin_type_id) ??
    skinTypes.find((s) => s.name === latest.skin_type_name);
  const toneOf = (name: string) => skinTypes.find((s) => s.name === name)?.tone;
  const scores =
    latest.scores && typeof latest.scores === "object" && !Array.isArray(latest.scores)
      ? latest.scores
      : null;
  const maxScore = scores ? Math.max(1, ...SKIN_KEYS.map((k) => Number(scores[k] ?? 0))) : 1;

  return (
    <div className="space-y-6">
      <PageHeader title="Profil Kulit" description="Ringkasan jenis kulit berdasarkan konsultasi terakhirmu.">
        {retake}
      </PageHeader>

      <section className="bg-blush shadow-soft rounded-3xl p-6 md:p-8">
        <p className="text-sm text-accent-foreground">Jenis kulit {me.name}</p>
        <h2 className="mt-1 font-display text-4xl">{latest.skin_type_name}</h2>
        {type?.label ? <p className="text-muted-foreground">{type.label}</p> : null}
        <p className="mt-3 text-sm text-muted-foreground">
          Hasil konsultasi terakhir pada {formatDate(latest.created_at)}.
        </p>
      </section>

      {type ? <SkinTypeSummary type={type} /> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">Hasil konsultasi terakhir</CardTitle>
          </CardHeader>
          <CardContent>
            {scores ? (
              <ul className="space-y-3">
                {SKIN_KEYS.map((key) => {
                  const value = Number(scores[key] ?? 0);
                  return (
                    <li key={key}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span>{SKIN_NAMES[key]}</span>
                        <span className="text-muted-foreground">{value} poin</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${(value / maxScore) * 100}%`,
                            backgroundColor: toneColor(toneOf(SKIN_NAMES[key])),
                          }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Teridentifikasi sebagai {latest.skin_type_name} pada {formatDate(latest.created_at)}.
                Rincian poin tersedia untuk konsultasi berikutnya.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">Riwayat perubahan</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {history.map((h, i) => {
                const previous = history[i + 1];
                const changed = previous && previous.skin_type_name !== h.skin_type_name;
                const t = toneOf(h.skin_type_name);
                return (
                  <li key={h.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{formatDate(h.created_at)}</p>
                      <p className="text-xs text-muted-foreground">
                        {!previous
                          ? "Konsultasi pertama"
                          : changed
                            ? `Berubah dari ${previous.skin_type_name}`
                            : "Tidak berubah dari sebelumnya"}
                      </p>
                    </div>
                    <SkinBadge name={h.skin_type_name} {...(t === undefined ? {} : { tone: t })} />
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </div>

      <Disclaimer />
    </div>
  );
}
