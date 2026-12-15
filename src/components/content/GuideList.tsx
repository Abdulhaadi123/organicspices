"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { CATEGORIES } from "@/data/catalog";
import { GUIDE } from "@/data/guide";
import { HEAT_LABEL, PRODUCTS, type CategoryId } from "@/data/products";

/** The spices in the guide, built when drawn because the catalogue can change. */
const guideRows = () => PRODUCTS.filter((p) => GUIDE[p.slug]);
const guideTabs = (): { id: "all" | CategoryId; label: string }[] => [{ id: "all", label: "All" }, ...CATEGORIES.filter((c) => c.id === "whole" || c.id === "ground" || c.id === "blends").map((c) => ({ id: c.id, label: c.name }))];

/** Every spice with its taste and the moment to add it. Filter by type or search by name. */
export function GuideList() {
  const [tab, setTab] = useState<"all" | CategoryId>("all");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = useMemo(() => guideRows().filter((p) => (tab === "all" || p.category === tab) && (!q || `${p.name} ${p.local ?? ""}`.toLowerCase().includes(q))), [tab, q]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Type of spice" className="flex flex-wrap gap-2">
          {guideTabs().map((t) => (
            <button key={t.id} type="button" className="chip" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Search the guide</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a spice" className="field w-full pl-10" />
        </label>
      </div>

      <p className="mt-4 text-sm text-muted" role="status">
        {rows.length} {rows.length === 1 ? "spice" : "spices"}
      </p>

      {rows.length === 0 ? (
        <p className="mt-6 rounded-lg bg-mist p-5">No spice matches “{query}”. Try a shorter name, or clear the search.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {rows.map((p) => {
            const note = GUIDE[p.slug];
            return (
              <li key={p.slug} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-1 py-4 md:grid-cols-[4.5rem_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.6fr)_6rem] md:gap-x-6">
                <Link href={`/product/${p.slug}`} className="tile relative row-span-3 block aspect-square md:row-span-1" style={{ background: p.wash }} tabIndex={-1} aria-hidden="true">
                  <Image src={p.images[0].src} alt="" fill sizes="4.5rem" className="object-contain" />
                </Link>
                <div>
                  <Link href={`/product/${p.slug}`} className="font-bold hover:underline">
                    {p.name}
                  </Link>
                  {p.local && <p className="local text-muted">{p.local}</p>}
                </div>
                <p>
                  <span className="text-xs font-bold text-muted md:sr-only">Tastes </span>
                  {note.taste}
                </p>
                <p className="text-ink/80">
                  <span className="text-xs font-bold text-muted md:sr-only">Add it </span>
                  {note.when}
                </p>
                <p className="text-sm text-muted md:text-right">{p.heat === undefined ? "" : HEAT_LABEL[p.heat]}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
