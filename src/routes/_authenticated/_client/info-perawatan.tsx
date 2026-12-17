import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Droplets, FlaskConical, Lightbulb, ListOrdered } from "lucide-react";
import { Disclaimer, PageHeader } from "@/components/brand";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { SkinTypeSummary } from "@/components/skin-result";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pageHead } from "@/lib/head";
import { myConsultationsQuery, skinTypesQuery } from "@/lib/queries";
import { GENERAL_TIPS, INGREDIENT_GLOSSARY, ROUTINE_ORDER } from "@/lib/skincare-content";

export const Route = createFileRoute("/_authenticated/_client/info-perawatan")({
  head: () => pageHead("Info Perawatan", "Rutinitas dasar, tips, dan kandungan skincare yang umum untuk setiap jenis kulit."),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(skinTypesQuery),
      context.queryClient.ensureQueryData(myConsultationsQuery(context.me.id)),
    ]),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: InfoPerawatan,
});

function InfoPerawatan() {
  const { me } = Route.useRouteContext();
  const { data: skinTypes } = useSuspenseQuery(skinTypesQuery);
  const { data: history } = useSuspenseQuery(myConsultationsQuery(me.id));
  const mine = skinTypes.find((s) => s.id === history[0]?.skin_type_id) ?? skinTypes[0];

  return (
    <div className="space-y-8">
      <PageHeader title="Info Perawatan" description="Informasi edukatif tentang perawatan kulit berdasarkan jenis kulit." />

      {mine ? (
        <Tabs defaultValue={mine.id}>
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
            {skinTypes.map((s) => (
              <TabsTrigger key={s.id} value={s.id}>
                {s.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {skinTypes.map((s) => (
            <TabsContent key={s.id} value={s.id} className="mt-4 space-y-4">
              <SkinTypeSummary type={s} />
              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-display text-xl">
                      <Droplets className="size-5 text-primary" aria-hidden />
                      Rutinitas dasar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-2">
                      {s.routine.map((step, i) => (
                        <li key={step} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 text-sm">
                          <span className="flex size-6 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                            {i + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-display text-xl">
                      <FlaskConical className="size-5 text-primary" aria-hidden />
                      Bahan yang umum digunakan
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {s.ingredients.map((ing) => (
                      <span key={ing} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                        {ing}
                      </span>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">Belum ada informasi jenis kulit.</CardContent>
        </Card>
      )}

      <section>
        <h2 className="flex items-center gap-2 font-display text-2xl">
          <ListOrdered className="size-5 text-primary" aria-hidden />
          Urutan penggunaan skincare
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ROUTINE_ORDER.map((r, i) => (
            <Card key={r.step}>
              <CardContent className="p-4">
                <p className="text-xs font-semibold text-primary">Langkah {i + 1}</p>
                <p className="mt-1 font-semibold">{r.step}</p>
                <p className="mt-1 text-xs text-muted-foreground">{r.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 font-display text-2xl">
          <Lightbulb className="size-5 text-primary" aria-hidden />
          Tips menjaga kesehatan kulit
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GENERAL_TIPS.map((t) => (
            <Card key={t.title}>
              <CardContent className="p-4">
                <p className="text-sm font-semibold">{t.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 font-display text-2xl">
          <FlaskConical className="size-5 text-primary" aria-hidden />
          Kandungan skincare secara umum
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {INGREDIENT_GLOSSARY.map((g) => (
            <Card key={g.name}>
              <CardContent className="p-4">
                <p className="text-sm font-semibold">{g.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{g.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Disclaimer />
    </div>
  );
}
