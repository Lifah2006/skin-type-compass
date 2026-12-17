import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/brand";
import { RouteError, RouteNotFound } from "@/components/route-states";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toneColor } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { skinTypesQuery, type CareInfo, type SkinType } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/jenis-kulit")({
  head: () => pageHead("Kelola Jenis Kulit", "Tambah, ubah, dan hapus informasi jenis kulit serta perawatan umumnya."),
  loader: ({ context }) => context.queryClient.ensureQueryData(skinTypesQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: JenisKulit,
});

type TypeForm = { id?: string; name: string; label: string; description: string; characteristics: string; ingredients: string; routine: string };
type CareForm = { id?: string; skinTypeId: string; title: string; content: string };
type DeleteTarget = { kind: "type" | "care"; id: string; name: string };

const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

const EMPTY_TYPE: TypeForm = { name: "", label: "", description: "", characteristics: "", ingredients: "", routine: "" };

function JenisKulit() {
  const queryClient = useQueryClient();
  const { data: skinTypes } = useSuspenseQuery(skinTypesQuery);
  const [typeForm, setTypeForm] = useState<TypeForm | null>(null);
  const [careForm, setCareForm] = useState<CareForm | null>(null);
  const [toDelete, setToDelete] = useState<DeleteTarget | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["skin-types"] });
  const onError = () => toast.error("Perubahan gagal disimpan. Silakan coba lagi.");

  const saveType = useMutation({
    mutationFn: async (form: TypeForm) => {
      const values = {
        name: form.name.trim(),
        label: form.label.trim(),
        description: form.description.trim(),
        characteristics: lines(form.characteristics),
        ingredients: lines(form.ingredients),
        routine: lines(form.routine),
      };
      const { error } = form.id
        ? await supabase.from("skin_types").update(values).eq("id", form.id)
        : await supabase.from("skin_types").insert({ ...values, tone: (skinTypes.length % 5) + 1 });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await refresh();
      setTypeForm(null);
      toast.success("Jenis kulit tersimpan.");
    },
    onError,
  });

  const saveCare = useMutation({
    mutationFn: async (form: CareForm) => {
      const values = { title: form.title.trim(), content: form.content.trim() };
      const { error } = form.id
        ? await supabase.from("care_infos").update(values).eq("id", form.id)
        : await supabase.from("care_infos").insert({ ...values, skin_type_id: form.skinTypeId });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await refresh();
      setCareForm(null);
      toast.success("Informasi perawatan tersimpan.");
    },
    onError,
  });

  const remove = useMutation({
    mutationFn: async (target: DeleteTarget) => {
      const { error } = await supabase
        .from(target.kind === "type" ? "skin_types" : "care_infos")
        .delete()
        .eq("id", target.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await refresh();
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      setToDelete(null);
      toast.success("Data dihapus.");
    },
    onError,
  });

  function editType(s: SkinType) {
    setTypeForm({
      id: s.id,
      name: s.name,
      label: s.label,
      description: s.description,
      characteristics: s.characteristics.join("\n"),
      ingredients: s.ingredients.join("\n"),
      routine: s.routine.join("\n"),
    });
  }

  function editCare(c: CareInfo) {
    setCareForm({ id: c.id, skinTypeId: c.skin_type_id, title: c.title, content: c.content });
  }

  function submitType(e: FormEvent) {
    e.preventDefault();
    if (typeForm) saveType.mutate(typeForm);
  }

  function submitCare(e: FormEvent) {
    e.preventDefault();
    if (careForm) saveCare.mutate(careForm);
  }

  return (
    <div>
      <PageHeader title="Kelola Jenis Kulit" description="Atur deskripsi, karakteristik, dan informasi perawatan umum.">
        <Button onClick={() => setTypeForm(EMPTY_TYPE)}>
          <Plus className="size-4" />
          Tambah Jenis Kulit
        </Button>
      </PageHeader>

      <div className="space-y-4">
        {skinTypes.map((s) => (
          <Card key={s.id} data-testid="skin-type-card">
            <CardContent className="p-6">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: toneColor(s.tone) }} />
                    <h2 className="truncate font-display text-2xl">{s.name}</h2>
                  </div>
                  {s.label ? <p className="text-sm text-muted-foreground">{s.label}</p> : null}
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="outline" size="sm" onClick={() => editType(s)}>
                    <Pencil className="size-4" />
                    <span className="hidden sm:inline">Ubah</span>
                    <span className="sr-only sm:hidden">Ubah {s.name}</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setToDelete({ kind: "type", id: s.id, name: s.name })}>
                    <Trash2 className="size-4" />
                    <span className="hidden sm:inline">Hapus</span>
                    <span className="sr-only sm:hidden">Hapus {s.name}</span>
                  </Button>
                </div>
              </div>

              <p className="mt-3 text-sm text-muted-foreground">{s.description}</p>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">Karakteristik</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                    {s.characteristics.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">Bahan yang umum digunakan</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {s.ingredients.map((ing) => (
                      <span key={ing} className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-border pt-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-muted-foreground">
                    Informasi perawatan ({s.care_infos.length})
                  </p>
                  <Button variant="ghost" size="sm" onClick={() => setCareForm({ skinTypeId: s.id, title: "", content: "" })}>
                    <Plus className="size-4" />
                    Tambah Perawatan
                  </Button>
                </div>
                <ul className="mt-2 space-y-2">
                  {s.care_infos.map((c) => (
                    <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-xl bg-muted/60 p-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{c.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{c.content}</p>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <Button variant="ghost" size="icon" aria-label={`Ubah ${c.title}`} onClick={() => editCare(c)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Hapus ${c.title}`}
                          onClick={() => setToDelete({ kind: "care", id: c.id, name: c.title })}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={typeForm !== null} onOpenChange={(open) => !open && setTypeForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {typeForm?.id ? "Ubah Jenis Kulit" : "Tambah Jenis Kulit"}
            </DialogTitle>
          </DialogHeader>
          {typeForm ? (
            <form onSubmit={submitType} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="type-name">Nama jenis kulit</Label>
                  <Input id="type-name" required maxLength={60} value={typeForm.name} onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type-label">Nama dalam bahasa Indonesia</Label>
                  <Input id="type-label" maxLength={60} value={typeForm.label} onChange={(e) => setTypeForm({ ...typeForm, label: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="type-description">Deskripsi</Label>
                <Textarea id="type-description" required rows={3} value={typeForm.description} onChange={(e) => setTypeForm({ ...typeForm, description: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type-characteristics">Karakteristik (satu per baris)</Label>
                <Textarea id="type-characteristics" rows={4} value={typeForm.characteristics} onChange={(e) => setTypeForm({ ...typeForm, characteristics: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type-ingredients">Bahan yang umum digunakan (satu per baris)</Label>
                <Textarea id="type-ingredients" rows={3} value={typeForm.ingredients} onChange={(e) => setTypeForm({ ...typeForm, ingredients: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type-routine">Urutan rutinitas dasar (satu per baris)</Label>
                <Textarea id="type-routine" rows={3} value={typeForm.routine} onChange={(e) => setTypeForm({ ...typeForm, routine: e.target.value })} />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setTypeForm(null)}>
                  Batal
                </Button>
                <Button type="submit" disabled={saveType.isPending}>
                  {saveType.isPending ? "Menyimpan..." : "Simpan"}
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={careForm !== null} onOpenChange={(open) => !open && setCareForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {careForm?.id ? "Ubah Informasi Perawatan" : "Tambah Informasi Perawatan"}
            </DialogTitle>
          </DialogHeader>
          {careForm ? (
            <form onSubmit={submitCare} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="care-title">Judul</Label>
                <Input id="care-title" required maxLength={80} value={careForm.title} onChange={(e) => setCareForm({ ...careForm, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="care-content">Isi informasi</Label>
                <Textarea id="care-content" required rows={4} value={careForm.content} onChange={(e) => setCareForm({ ...careForm, content: e.target.value })} />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setCareForm(null)}>
                  Batal
                </Button>
                <Button type="submit" disabled={saveCare.isPending}>
                  {saveCare.isPending ? "Menyimpan..." : "Simpan"}
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus "{toDelete?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete?.kind === "type"
                ? "Jenis kulit beserta informasi perawatannya akan dihapus. Riwayat konsultasi pengguna tetap tersimpan."
                : "Informasi perawatan ini akan dihapus."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (toDelete) remove.mutate(toDelete);
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
