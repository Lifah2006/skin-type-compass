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
import { NO_CONSULTATION, skinTypesQuery, usersQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/pengguna")({
  validateSearch: z.object({ q: z.string().optional(), jenis: z.string().optional() }),
  loaderDeps: ({ search }) => ({ q: search.q ?? "", jenis: search.jenis ?? "" }),
  head: () => pageHead("Kelola Pengguna", "Daftar pengguna BeautyShelf beserta jenis kulit dan tanggal registrasi."),
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData(usersQuery(deps.q, deps.jenis)),
      context.queryClient.ensureQueryData(skinTypesQuery),
    ]),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Pengguna,
});

function Pengguna() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = search.q ?? "";
  const jenis = search.jenis ?? "";
  const { data: skinTypes } = useSuspenseQuery(skinTypesQuery);
  const users = useQuery({ ...usersQuery(q, jenis), placeholderData: keepPreviousData });
  const [selected, setSelected] = useState<{ id: string; name: string } | null>(null);
  const rows = users.data ?? [];

  return (
    <div>
      <PageHeader title="Kelola Pengguna" description="Cari dan saring pengguna berdasarkan jenis kulit." />
      <ListFilters
        q={q}
        jenis={jenis}
        placeholder="Cari nama atau email"
        options={[
          ...skinTypes.map((s) => ({ value: s.name, label: s.name })),
          { value: NO_CONSULTATION, label: "Belum konsultasi" },
        ]}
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
                  <TableHead>Nama</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Tanggal registrasi</TableHead>
                  <TableHead>Jenis kulit</TableHead>
                  <TableHead className="text-right">Riwayat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                      {users.isError
                        ? "Data pengguna gagal dimuat."
                        : users.isPending
                          ? "Memuat data..."
                          : "Tidak ada pengguna yang cocok."}
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((u) => {
                    const t = skinTypes.find((s) => s.name === u.skin_type_name)?.tone;
                    return (
                      <TableRow key={u.id}>
                        <TableCell className="whitespace-nowrap font-medium">{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell className="whitespace-nowrap">{formatDate(u.created_at)}</TableCell>
                        <TableCell>
                          <SkinBadge name={u.skin_type_name} {...(t === undefined ? {} : { tone: t })} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => u.id && setSelected({ id: u.id, name: u.name ?? "" })}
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
      <p className="mt-3 text-xs text-muted-foreground">{rows.length} pengguna ditampilkan.</p>
      <UserHistoryDialog user={selected} skinTypes={skinTypes} onClose={() => setSelected(null)} />
    </div>
  );
}
