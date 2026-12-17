import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Disclaimer, PageHeader } from "@/components/brand";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { SkinTypeSummary } from "@/components/skin-result";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { pageHead } from "@/lib/head";
import { skinTypesQuery, type SkinType } from "@/lib/queries";
import { QUESTIONS, SKIN_NAMES, scoreAnswers } from "@/lib/quiz";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/_client/konsultasi")({
  head: () => pageHead("Konsultasi Kulit", "Isi kuesioner tujuh pertanyaan untuk membantu mengenali jenis kulit Anda."),
  loader: ({ context }) => context.queryClient.ensureQueryData(skinTypesQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Konsultasi,
});

function Konsultasi() {
  const { me } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const { data: skinTypes } = useSuspenseQuery(skinTypesQuery);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ name: string; type: SkinType | undefined } | null>(null);

  const save = useMutation({
    mutationFn: async () => {
      const { result: key, scores } = scoreAnswers(answers);
      const type = skinTypes.find((s) => s.slug === key);
      const name = type?.name ?? SKIN_NAMES[key];
      const { error } = await supabase.from("consultations").insert({
        user_id: me.id,
        skin_type_id: type?.id ?? null,
        skin_type_name: name,
        scores,
      });
      if (error) throw new Error(error.message);
      return { name, type };
    },
    onSuccess: async (data) => {
      setResult(data);
      await queryClient.invalidateQueries({ queryKey: ["consultations"] });
      toast.success("Hasil konsultasi tersimpan.");
    },
    onError: () => toast.error("Hasil gagal disimpan. Silakan coba lagi."),
  });

  function restart() {
    setAnswers({});
    setStep(0);
    setResult(null);
  }

  if (result) {
    return (
      <div className="space-y-6">
        <section className="bg-blush shadow-soft rounded-3xl p-6 text-center md:p-10">
          <p className="text-sm text-accent-foreground">Hasil identifikasi jenis kulit</p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">{result.name}</h1>
          {result.type?.label ? <p className="mt-1 text-muted-foreground">{result.type.label}</p> : null}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/profil-kulit">Lihat Profil Kulit</Link>
            </Button>
            <Button variant="outline" onClick={restart}>
              <RotateCcw className="size-4" />
              Ulangi Kuesioner
            </Button>
          </div>
        </section>
        {result.type ? <SkinTypeSummary type={result.type} /> : null}
        <Disclaimer />
      </div>
    );
  }

  const question = QUESTIONS[step];
  if (!question) return null;
  const selected = answers[question.id];
  const isLast = step === QUESTIONS.length - 1;
  const answered = Object.keys(answers).length;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Konsultasi Kulit" description="Pilih jawaban yang paling sesuai dengan kondisi kulitmu sehari-hari." />
      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Pertanyaan {step + 1} dari {QUESTIONS.length}
          </span>
          <span>{answered} terjawab</span>
        </div>
        <Progress value={((step + 1) / QUESTIONS.length) * 100} />
      </div>

      <Card>
        <CardContent className="p-6">
          <h2 id="question-title" className="font-display text-2xl">
            {question.text}
          </h2>
          <div role="radiogroup" aria-labelledby="question-title" className="mt-5 space-y-3">
            {question.options.map((option) => {
              const active = selected === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setAnswers((a) => ({ ...a, [question.id]: option.id }))}
                  className={cn(
                    "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-4 text-left text-sm transition-colors",
                    active ? "border-primary bg-accent text-accent-foreground" : "border-border bg-card hover:bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-5 items-center justify-center rounded-full border",
                      active ? "border-primary bg-primary text-primary-foreground" : "border-input",
                    )}
                  >
                    {active ? <Check className="size-3" aria-hidden /> : null}
                  </span>
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft className="size-4" />
              Kembali
            </Button>
            {isLast ? (
              <Button disabled={!selected || save.isPending} onClick={() => save.mutate()}>
                {save.isPending ? "Menyimpan..." : "Lihat Hasil"}
              </Button>
            ) : (
              <Button disabled={!selected} onClick={() => setStep((s) => s + 1)}>
                Lanjut
                <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
