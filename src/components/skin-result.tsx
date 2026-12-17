import { CheckCircle2 } from "lucide-react";
import type { SkinType } from "@/lib/queries";
import { toneColor } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** Ringkasan satu jenis kulit: deskripsi, karakteristik, dan perawatan umum. */
export function SkinTypeSummary({ type, careLimit }: { type: SkinType; careLimit?: number }) {
  const care = careLimit ? type.care_infos.slice(0, careLimit) : type.care_infos;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Karakteristik</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{type.description}</p>
          <ul className="mt-4 space-y-2">
            {type.characteristics.map((c) => (
              <li key={c} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" style={{ color: toneColor(type.tone) }} aria-hidden />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Perawatan umum</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {care.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada informasi perawatan.</p>
          ) : (
            care.map((c) => (
              <div key={c.id} className="rounded-xl bg-muted/60 p-3">
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{c.content}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
