"use client";

/**
 * The shelf with filters, sorting and search. The state lives in the address bar, so a filtered view can be shared and
 * the back button works. Filters sit in a side column on wide screens and in a sheet on phones.
 */
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, COLLECTIONS } from "@/data/catalog";
import { PRODUCTS, pickProducts } from "@/data/products";
import { EMPTY_FILTERS, HEAT_FILTERS, PRICE_BANDS, SORTS, applyFilters, readFilters, writeFilters, type Filters, type SortId } from "@/lib/commerce/filters";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductGrid } from "@/components/product/ProductCard";

const PAGE_SIZE = 12;
type ListKey = "category" | "use" | "price" | "heat";

interface Group {
  key: ListKey;
  title: string;
  options: { id: string; label: string }[];
}

const GROUPS: Group[] = [
  { key: "category", title: "Category", options: CATEGORIES.map((c) => ({ id: c.id, label: c.name })) },
  { key: "use", title: "Cooking", options: COLLECTIONS.map((c) => ({ id: c.slug, label: c.name })) },
  { key: "price", title: "Price", options: PRICE_BANDS.map((b) => ({ id: b.id, label: b.label })) },
  { key: "heat", title: "Heat", options: HEAT_FILTERS },
];

function countFor(filters: Filters, group: Group, option: string, pool: typeof PRODUCTS) {
  return applyFilters({ ...filters, [group.key]: [option] }, pool).length;
}

function FilterPanel({ filters, pool, hide, set }: { filters: Filters; pool: typeof PRODUCTS; hide: ListKey[]; set: (f: Filters) => void }) {
  const toggle = (key: ListKey, id: string) => set({ ...filters, [key]: filters[key].includes(id) ? filters[key].filter((x) => x !== id) : [...filters[key], id] });
  return (
    <div className="space-y-6">
      {GROUPS.filter((g) => !hide.includes(g.key)).map((group) => {
        // an option nothing on this shelf matches is left out, so a shelf page only lists what it can filter
        const options = group.options.filter((o) => filters[group.key].includes(o.id) || applyFilters({ ...EMPTY_FILTERS, [group.key]: [o.id] }, pool).length > 0);
        if (!options.length) return null;
        return (
          <fieldset key={group.key}>
            <legend className="mb-2 font-display font-bold">{group.title}</legend>
            {options.map((o) => {
              const count = countFor(filters, group, o.id, pool);
              const checked = filters[group.key].includes(o.id);
              return (
                <label key={o.id} className={`flex cursor-pointer items-center gap-2.5 py-1.5 text-[0.95rem] ${!count && !checked ? "text-muted" : ""}`}>
                  <input type="checkbox" checked={checked} onChange={() => toggle(group.key, o.id)} className="h-4 w-4 accent-chilli" />
                  <span className="flex-1">{o.label}</span>
                  <span className="tnum text-sm text-muted">{count}</span>
                </label>
              );
            })}
          </fieldset>
        );
      })}
      <label className="flex cursor-pointer items-center gap-2.5 border-t border-line pt-4 font-semibold">
        <input type="checkbox" checked={filters.offers} onChange={() => set({ ...filters, offers: !filters.offers })} className="h-4 w-4 accent-chilli" />
        On offer only
      </label>
    </div>
  );
}

export function ShopClient({ slugs, hide = [] }: { slugs?: string[]; hide?: ListKey[] }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const filters = useMemo(() => readFilters(new URLSearchParams(params.toString())), [params]);
  const pool = useMemo(() => (slugs ? pickProducts(slugs) : PRODUCTS), [slugs]);
  const results = applyFilters(filters, pool);
  // heat only means something for spices, so a shelf without any hides the group
  const hidden = useMemo(() => (pool.some((x) => x.heat !== undefined) ? hide : [...hide, "heat" as const]), [pool, hide]);
  const [sheet, setSheet] = useState(false);
  const key = params.toString();
  const [paging, setPaging] = useState({ key, shown: PAGE_SIZE });
  const shown = paging.key === key ? paging.shown : PAGE_SIZE;

  const set = (next: Filters) => window.history.replaceState(null, "", `${pathname}${writeFilters(next)}`);

  const chips = [
    ...GROUPS.flatMap((g) => filters[g.key].map((id) => ({ id: `${g.key}-${id}`, label: g.options.find((o) => o.id === id)?.label ?? id, remove: () => set({ ...filters, [g.key]: filters[g.key].filter((x) => x !== id) }) }))),
    ...(filters.offers ? [{ id: "offers", label: "On offer", remove: () => set({ ...filters, offers: false }) }] : []),
    ...(filters.q ? [{ id: "q", label: `“${filters.q}”`, remove: () => set({ ...filters, q: "" }) }] : []),
  ];
  const clear = () => set({ ...EMPTY_FILTERS, sort: filters.sort });

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
      <aside className="hidden lg:block" aria-label="Filters">
        <FilterPanel filters={filters} pool={pool} hide={hidden} set={set} />
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <p className="text-muted" role="status">
            {results.length} {results.length === 1 ? "product" : "products"}
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn btn-secondary btn-sm lg:hidden" onClick={() => setSheet(true)}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters{chips.length ? ` (${chips.length})` : ""}
            </button>
            <label className="flex items-center gap-2 text-sm">
              <span className="max-sm:sr-only">Sort by</span>
              <select className="field !min-h-10 !w-auto !py-1 text-sm" value={filters.sort} onChange={(e) => set({ ...filters, sort: e.target.value as SortId })}>
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {chips.length > 0 && (
          <ul className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={c.remove} className="inline-flex items-center gap-1.5 rounded-md bg-tile py-1.5 pl-3 pr-2 text-sm font-semibold">
                  {c.label}
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">Remove filter</span>
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clear} className="link text-sm">
                Clear all
              </button>
            </li>
          </ul>
        )}

        <div className="mt-6">
          <h2 className="sr-only">Products</h2>
          {results.length ? (
            <ProductGrid products={results.slice(0, shown)} priority={4} className="lg:!grid-cols-3 xl:!grid-cols-4" />
          ) : (
            <EmptyState icon={<PackageSearch className="h-6 w-6" />} title="No products match" text="Remove a filter or search for something broader.">
              <button type="button" className="btn btn-primary" onClick={clear}>
                Clear filters
              </button>
            </EmptyState>
          )}
        </div>

        {results.length > shown && (
          <div className="mt-10 text-center">
            <p className="mb-3 text-sm text-muted">
              Showing {shown} of {results.length}
            </p>
            <button type="button" className="btn btn-secondary" onClick={() => setPaging({ key, shown: shown + PAGE_SIZE })}>
              Show more
            </button>
          </div>
        )}
      </div>

      <Dialog open={sheet} onClose={() => setSheet(false)} kind="sheet" label="Filters">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="h-sub">Filters</h2>
          <button type="button" onClick={() => setSheet(false)} className="icon-btn" aria-label="Close filters">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <FilterPanel filters={filters} pool={pool} hide={hidden} set={set} />
        </div>
        <div className="flex gap-2 border-t border-line p-3">
          <button type="button" className="btn btn-secondary flex-1" onClick={clear}>
            Clear
          </button>
          <button type="button" className="btn btn-primary flex-1" onClick={() => setSheet(false)}>
            Show {results.length}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
