"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { smallInput } from "./ui";

export interface PickItem {
  slug: string;
  name: string;
}

/** Choose products by name. The chosen ones show as small tags that can be removed or, when `ordered`, moved. */
export function ProductPicker({ label, items, value, onChange, hint, exclude }: { label: string; items: PickItem[]; value: string[]; onChange: (next: string[]) => void; hint?: string; exclude?: string }) {
  const [query, setQuery] = useState("");
  const byslug = useMemo(() => new Map(items.map((i) => [i.slug, i.name])), [items]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return items.filter((i) => i.slug !== exclude && !value.includes(i.slug) && `${i.name} ${i.slug}`.toLowerCase().includes(q)).slice(0, 8);
  }, [query, items, value, exclude]);

  return (
    <div>
      <p className="mb-1 text-sm font-bold">{label}</p>
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {value.map((slug) => (
            <li key={slug} className="inline-flex items-center gap-1.5 rounded-md bg-ink/8 py-1 pl-2.5 pr-1 text-sm font-semibold">
              {byslug.get(slug) ?? slug}
              <button type="button" aria-label={`Remove ${byslug.get(slug) ?? slug}`} onClick={() => onChange(value.filter((s) => s !== slug))} className="grid h-6 w-6 place-items-center rounded hover:bg-ink hover:text-paper">
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative">
        <input className={`${smallInput} w-full`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a product name to add it" aria-label={`Add to ${label}`} />
        {matches.length > 0 && (
          <ul className="absolute left-0 right-0 top-full z-10 mt-1 max-h-60 overflow-y-auto rounded-md border border-line bg-white shadow-lift">
            {matches.map((m) => (
              <li key={m.slug}>
                <button
                  type="button"
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-mist"
                  onClick={() => {
                    onChange([...value, m.slug]);
                    setQuery("");
                  }}
                >
                  {m.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
