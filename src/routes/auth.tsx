import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BrandMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: "daftar" } =>
    s["mode"] === "daftar" ? { mode: "daftar" } : {},
  head: () =>
    pageHead("Masuk atau Daftar", "Masuk ke akun BeautyShelf atau buat akun baru untuk mulai konsultasi jenis kulit."),
  component: AuthPage,
});

const DEMO = [
  { label: "Admin", icon: ShieldCheck, email: "admin@beautyshelf.com", password: "admin123" },
  { label: "Client", icon: UserRound, email: "user@beautyshelf.com", password: "user123" },
];

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const [tab, setTab] = useState(mode === "daftar" ? "daftar" : "masuk");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  async function signIn(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      toast.error("Email atau kata sandi salah.");
      return;
    }
    navigate({ to: "/dashboard" });
  }

  async function signUp(e: FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Kata sandi minimal 6 karakter.");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() }, emailRedirectTo: window.location.origin },
    });
    setBusy(false);
    if (error) {
      toast.error(
        error.message.toLowerCase().includes("registered")
          ? "Email sudah terdaftar. Silakan masuk."
          : "Pendaftaran gagal. Periksa kembali data Anda.",
      );
      return;
    }
    if (!data.session) {
      toast.success("Akun dibuat. Periksa email Anda untuk konfirmasi, lalu masuk.");
      setTab("masuk");
      return;
    }
    toast.success("Akun berhasil dibuat. Selamat datang!");
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="bg-blush flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <BrandMark />
          <span className="font-display text-3xl">BeautyShelf</span>
        </Link>
        <Card className="shadow-soft">
          <CardContent className="p-6">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="masuk">Masuk</TabsTrigger>
                <TabsTrigger value="daftar">Daftar</TabsTrigger>
              </TabsList>

              <TabsContent value="masuk">
                <form onSubmit={signIn} className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input id="login-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Kata sandi</Label>
                    <Input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full" disabled={busy}>
                    {busy ? "Memproses..." : "Masuk"}
                  </Button>
                </form>
                <div className="mt-6">
                  <p className="text-xs font-medium text-muted-foreground">Akun demo</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {DEMO.map((d) => (
                      <button
                        key={d.email}
                        type="button"
                        onClick={() => {
                          setEmail(d.email);
                          setPassword(d.password);
                        }}
                        className="rounded-xl border border-border bg-muted/50 p-3 text-left transition-colors hover:bg-accent"
                      >
                        <span className="flex items-center gap-2 text-sm font-semibold">
                          <d.icon className="size-4 text-primary" aria-hidden />
                          Isi akun {d.label}
                        </span>
                        <span className="mt-1 block truncate text-xs text-muted-foreground">{d.email}</span>
                        <span className="block text-xs text-muted-foreground">{d.password}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="daftar">
                <form onSubmit={signUp} className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-name">Nama lengkap</Label>
                    <Input id="reg-name" autoComplete="name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-email">Email</Label>
                    <Input id="reg-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-password">Kata sandi</Label>
                    <Input id="reg-password" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
                    <p className="text-xs text-muted-foreground">Minimal 6 karakter.</p>
                  </div>
                  <Button type="submit" className="w-full" disabled={busy}>
                    {busy ? "Memproses..." : "Buat Akun"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
