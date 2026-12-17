import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { toneColor } from "@/lib/format";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground",
        className,
      )}
    >
      <Sparkles className="size-4" aria-hidden />
    </span>
  );
}

export function SkinBadge({ name, tone }: { name: string | null | undefined; tone?: number }) {
  if (!name) {
    return (
      <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
        Belum konsultasi
      </span>
    );
  }
  const color = toneColor(tone);
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium text-foreground"
      style={{ backgroundColor: `color-mix(in oklab, ${color} 28%, transparent)` }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
      {name}
    </span>
  );
}

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-3xl text-foreground">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children ? <div className="shrink-0">{children}</div> : null}
    </div>
  );
}

export function Disclaimer() {
  return (
    <p className="rounded-xl border border-dashed border-border bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
      Informasi di BeautyShelf bersifat edukatif dan umum, bukan diagnosis atau saran medis. Untuk
      masalah kulit yang berat atau menetap, konsultasikan dengan dokter kulit.
    </p>
  );
}
