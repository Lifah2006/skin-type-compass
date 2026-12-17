import { useQuery } from "@tanstack/react-query";
import { SkinBadge } from "@/components/brand";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDate } from "@/lib/format";
import { userHistoryQuery, type SkinType } from "@/lib/queries";

export function UserHistoryDialog({
  user,
  skinTypes,
  onClose,
}: {
  user: { id: string; name: string } | null;
  skinTypes: SkinType[];
  onClose: () => void;
}) {
  const history = useQuery({ ...userHistoryQuery(user?.id ?? ""), enabled: Boolean(user) });
  return (
    <Dialog open={Boolean(user)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Riwayat konsultasi</DialogTitle>
          <DialogDescription>{user?.name}</DialogDescription>
        </DialogHeader>
        {history.isPending ? (
          <p className="text-sm text-muted-foreground">Memuat riwayat...</p>
        ) : history.isError ? (
          <p className="text-sm text-destructive">Riwayat gagal dimuat.</p>
        ) : history.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Pengguna ini belum pernah konsultasi.</p>
        ) : (
          <ul className="divide-y divide-border">
            {history.data.map((h) => {
              const t = skinTypes.find((s) => s.name === h.skin_type_name)?.tone;
              return (
                <li key={h.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="text-sm">{formatDate(h.created_at)}</span>
                  <SkinBadge name={h.skin_type_name} {...(t === undefined ? {} : { tone: t })} />
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
