import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ALL = "semua";

/** Kotak pencarian dan filter jenis kulit; nilainya disimpan di alamat halaman oleh pemanggil. */
export function ListFilters({
  q,
  jenis,
  options,
  placeholder,
  onChange,
}: {
  q: string;
  jenis: string;
  options: { value: string; label: string }[];
  placeholder: string;
  onChange: (next: { q: string; jenis: string }) => void;
}) {
  const [text, setText] = useState(q);

  useEffect(() => {
    if (text === q) return;
    const timer = setTimeout(() => onChange({ q: text, jenis }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          aria-label={placeholder}
          placeholder={placeholder}
          className="pl-9"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      <Select value={jenis || ALL} onValueChange={(v) => onChange({ q: text, jenis: v === ALL ? "" : v })}>
        <SelectTrigger aria-label="Filter jenis kulit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Semua jenis kulit</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
