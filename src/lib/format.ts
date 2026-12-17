export function formatDate(iso: string | null | undefined) {
  if (!iso) return "-";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(iso));
}

export function toneColor(tone: number | null | undefined) {
  const n = (((tone ?? 1) - 1) % 5) + 1;
  return `var(--chart-${n})`;
}

/** Membersihkan teks pencarian agar aman dipakai di filter. */
export function cleanSearch(text: string) {
  return text.replace(/[,()%*\\"]/g, " ").trim();
}
