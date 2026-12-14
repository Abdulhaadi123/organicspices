"use client";

/** A few products listed beside a film, each with its own add button. */
import Link from "next/link";
import { Plus } from "lucide-react";
import { defaultVariant, pickProducts } from "@/data/products";
import { formatPKR } from "@/lib/format";
import { useAddToBag } from "@/components/product/useActions";

export function PickList({ slugs }: { slugs: string[] }) {
  const add = useAddToBag();
  return (
    <ul className="mt-6 border-t border-ink/20">
      {pickProducts(slugs).map((p) => {
        const v = defaultVariant(p);
        return (
          <li key={p.slug} className="flex items-center gap-3 border-b border-ink/20 py-2.5">
            <Link href={`/product/${p.slug}`} className="group min-w-0 flex-1">
              <span className="block font-bold leading-snug group-hover:underline">{p.name}</span>
              <span className="tnum block text-sm text-ink/75">
                {formatPKR(v.price)} for {v.label.toLowerCase()}
              </span>
            </Link>
            <button type="button" onClick={() => add(p.slug, v.id)} className="add-square" aria-label={`Add ${p.name}, ${v.label}, to bag`}>
              <Plus className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
