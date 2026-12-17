import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, Droplets, HeartPulse, History, Leaf, Sparkles, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BrandMark, Disclaimer } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Konsultasi dan Pencatatan Jenis Kulit",
      "Kenali jenis kulit lewat kuesioner singkat, simpan riwayat konsultasi, dan pelajari perawatan kulit yang sesuai.",
    ),
  component: Index,
});

const FEATURES = [
  {
    icon: ClipboardList,
    title: "Kuesioner 7 pertanyaan",
    text: "Jawab pertanyaan sederhana tentang kondisi kulit sehari-hari dan dapatkan hasil identifikasi.",
  },
  {
    icon: History,
    title: "Riwayat tersimpan",
    text: "Setiap hasil konsultasi dicatat sehingga perubahan kondisi kulit mudah dipantau.",
  },
  {
    icon: HeartPulse,
    title: "Informasi perawatan",
    text: "Rutinitas dasar, kandungan yang umum dipakai, dan tips sesuai jenis kulit.",
  },
];

const TYPES = [
  { icon: Leaf, name: "Normal Skin", text: "Seimbang dan nyaman" },
  { icon: Droplets, name: "Oily Skin", text: "Cenderung mengilap" },
  { icon: Sun, name: "Dry Skin", text: "Terasa kencang dan kering" },
  { icon: Sparkles, name: "Combination Skin", text: "T-zone berminyak, pipi kering" },
  { icon: HeartPulse, name: "Sensitive Skin", text: "Mudah kemerahan" },
];

function Index() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-5 md:px-8">
        <Link to="/" className="flex items-center gap-2">
          <BrandMark />
          <span className="font-display text-2xl">BeautyShelf</span>
        </Link>
        <Button asChild variant={signedIn ? "default" : "outline"}>
          {signedIn ? <Link to="/dashboard">Buka Dashboard</Link> : <Link to="/auth">Masuk</Link>}
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 md:px-8">
        <section className="bg-blush shadow-soft rounded-3xl px-6 py-14 text-center md:px-16 md:py-20">
          <p className="text-sm font-medium tracking-wide text-accent-foreground">
            Konsultasi dan Pencatatan Jenis Kulit
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl leading-tight text-foreground md:text-6xl">
            Kenali kulitmu, rawat dengan lebih tepat
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground">
            Isi kuesioner singkat, lihat hasil identifikasi jenis kulit, dan pelajari perawatan umum
            yang sesuai. Semua riwayat tersimpan rapi di akunmu.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              {signedIn ? (
                <Link to="/konsultasi">Mulai Konsultasi</Link>
              ) : (
                <Link to="/auth" search={{ mode: "daftar" }}>
                  Mulai Konsultasi
                </Link>
              )}
            </Button>
            {!signedIn ? (
              <Button asChild size="lg" variant="outline">
                <Link to="/auth">Saya sudah punya akun</Link>
              </Button>
            ) : null}
          </div>
        </section>

        <section className="mt-12 grid gap-4 md:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title}>
              <CardContent className="p-6">
                <span className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <f.icon className="size-5" aria-hidden />
                </span>
                <h2 className="mt-4 font-display text-xl">{f.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl">Lima jenis kulit yang dikenali</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
            {TYPES.map((t) => (
              <div key={t.name} className="rounded-2xl border border-border bg-card p-4">
                <t.icon className="size-5 text-primary" aria-hidden />
                <p className="mt-3 text-sm font-semibold">{t.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{t.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12">
          <Disclaimer />
        </div>
      </main>
    </div>
  );
}
