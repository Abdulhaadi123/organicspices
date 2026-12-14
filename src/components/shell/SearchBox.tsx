"use client";

/** Search with suggestions as you type. Arrow keys move through them and Enter opens one. */
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Search } from "lucide-react";
import { fromPrice } from "@/data/products";
import { searchProducts } from "@/lib/commerce/filters";
import { formatPKR } from "@/lib/format";
import { cn } from "@/lib/cn";

const POPULAR = ["cardamom", "biryani", "chai", "turmeric", "gift"];

export function SearchBox({ autoFocus, onDone, initial = "" }: { autoFocus?: boolean; onDone?: () => void; initial?: string }) {
  const [q, setQ] = useState(initial);
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const listId = useId();
  const results = q.trim() ? searchProducts(q).slice(0, 5) : [];

  const go = (href: string) => {
    onDone?.();
    router.push(href);
  };

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && results[active]) go(`/product/${results[active].slug}`);
          else go(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            name="q"
            value={q}
            autoFocus={autoFocus}
            autoComplete="off"
            onChange={(e) => {
              setQ(e.target.value);
              setActive(-1);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const step = e.key === "ArrowDown" ? 1 : -1;
                setActive((a) => (results.length ? (a + step + results.length) % results.length : -1));
              }
            }}
            placeholder="Search spices, blends and sets"
            aria-label="Search products"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            className="field pl-10"
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {results.length > 0 ? (
        <ul id={listId} role="listbox" className="mt-2">
          {results.map((p, i) => (
            <li key={p.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <Link href={`/product/${p.slug}`} onClick={onDone} className={cn("flex items-center gap-3 rounded-lg p-2 hover:bg-mist", i === active && "bg-mist")}>
                <Image src={p.images[0].src} alt="" width={44} height={55} className="h-14 w-11 rounded-md object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="block truncate text-sm text-muted">{p.summary}</span>
                </span>
                <span className="tnum shrink-0 text-sm font-bold">{formatPKR(fromPrice(p))}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div id={listId} className="mt-3">
          {q.trim() && <p className="mb-3 text-sm text-muted">No products match “{q.trim()}”. Try a shorter word or one of these.</p>}
          <ul className="flex flex-wrap gap-2" aria-label="Popular searches">
            {POPULAR.map((term) => (
              <li key={term}>
                <button type="button" onClick={() => go(`/search?q=${term}`)} className="rounded-md border border-line px-3.5 py-1.5 text-sm font-semibold capitalize hover:bg-mist">
                  {term}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
