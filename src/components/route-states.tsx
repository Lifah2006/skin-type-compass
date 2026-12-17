import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h2 className="font-display text-2xl">Halaman gagal dimuat</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Terjadi kendala saat mengambil data. Silakan coba lagi.
      </p>
      <Button
        className="mt-6"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Coba lagi
      </Button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h2 className="font-display text-2xl">Halaman tidak ditemukan</h2>
      <Button asChild className="mt-6">
        <Link to="/">Kembali ke beranda</Link>
      </Button>
    </div>
  );
}
