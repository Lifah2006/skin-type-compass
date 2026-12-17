import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { PageHeader, SkinBadge } from "@/components/brand";
import { ListFilters } from "@/components/list-filters";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { UserHistoryDialog } from "@/components/user-history-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { recordsQuery, skinTypesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/konsultasi")({
  validateSearch: z.object({ q: z.string().optional(), jenis: z.string().optional() }),
  loaderDeps: ({ search }) => ({ q: search.q ?? "", jenis: search.jenis ?? "" }),
  head: () => pageHead("Catatan Konsultasi", "Seluruh hasil konsultasi jenis kulit pengguna BeautyShelf."),
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData(recordsQuery(deps.q, deps.jenis)),
      context.queryClient.ensureQueryData(skinTypesQuery),
    ]),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: CatatanKonsultasi,
});

function CatatanKonsultasi() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = search.q ?? "";
  const jenis = search.jenis ?? "";
  const { data: skinTypes } = useSuspenseQuery(skinTypesQuery);
  const records = useQuery({ ...recordsQuery(q, jenis), placeholderData: keepPreviousData });
  const [selected, setSelected] = useState<{ id: string; name: string } | null>(null);
  const rows = records.data ?? [];

  return (
    <div>
      <PageHeader title="Catatan Konsultasi" description="Seluruh hasil identifikasi jenis kulit pengguna." />
      <ListFilters
        q={q}
        jenis={jenis}
        placeholder="Cari nama atau email pengguna"
        options={skinTypes.map((s) => ({ value: s.name, label: s.name }))}
        onChange={(next) =>
          navigate({
            to: ".",
            replace: true,
            search: {
              ...(next.q ? { q: next.q } : {}),
              ...(next.jenis ? { jenis: next.jenis } : {}),
            },
          })
        }
      />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Tanggal konsultasi</TableHead>
                  <TableHead>Hasil identifikasi</TableHead>
                  <TableHead className="text-right">Riwayat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                      {records.isError
                        ? "Data konsultasi gagal dimuat."
                        : records.isPending
                          ? "Memuat data..."
                          : "Tidak ada konsultasi yang cocok."}
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((r) => {
                    const t = skinTypes.find((s) => s.name === r.skin_type_name)?.tone;
                    return (
                      <TableRow key={r.id}>
                        <TableCell>
                          <p className="whitespace-nowrap font-medium">{r.user_name}</p>
                          <p className="text-xs text-muted-foreground">{r.user_email}</p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">{formatDate(r.created_at)}</TableCell>
                        <TableCell>
                          <SkinBadge name={r.skin_type_name} {...(t === undefined ? {} : { tone: t })} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => r.user_id && setSelected({ id: r.user_id, name: r.user_name ?? "" })}
                          >
                            Lihat
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <p className="mt-3 text-xs text-muted-foreground">{rows.length} konsultasi ditampilkan.</p>
      <UserHistoryDialog user={selected} skinTypes={skinTypes} onClose={() => setSelected(null)} />
    </div>
  );
}
