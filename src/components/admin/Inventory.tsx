"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { adminApi, useAdminResource, type ProductRow } from "@/lib/admin/api";
import { formatPKR } from "@/lib/format";
import { AdminPage, Card, LoadGate, Pager, Pill, SmallButton, rowCls, smallInput, tableWrap, td, th, useNotice } from "./ui";
import { ImportCard } from "./ImportCard";

const PAGE = 25;
type Filter = "all" | "low" | "out" | "uncounted";

/** Stock and price for every size on one page, so a delivery of new stock takes a minute to enter. */
export function Inventory() {
  const load = useCallback(async () => {
    const [p, s] = await Promise.all([adminApi.products(), adminApi.settings()]);
    if (!p.ok) return p;
    return { ok: true as const, data: { products: p.data.products, low: s.ok ? s.data.settings.lowStock : 5 } };
  }, []);
  const { state, reload, mutate } = useAdminResource(load);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const notice = useNotice();

  return (
    <AdminPage title="Stock and prices" intro="Change how many you have and what each size costs. Leave stock empty to stop counting a size; type 0 to show Sold out.">
      <LoadGate state={state} reload={reload}>
        {({ products, low }) => {
          const q = query.trim().toLowerCase();
          const sizes = products.flatMap((p) => p.variants.map((v) => ({ p, v })));
          const keep = (v: ProductRow["variants"][number]) => (filter === "all" ? true : filter === "out" ? v.stock === 0 : filter === "low" ? v.stock !== undefined && v.stock > 0 && v.stock <= low : v.stock === undefined);
          const rows = sizes.filter(({ p, v }) => keep(v) && (!q || `${p.name} ${p.slug} ${p.sku ?? ""}`.toLowerCase().includes(q)));
          const pages = Math.max(1, Math.ceil(rows.length / PAGE));
          const cur = Math.min(page, pages);
          const shown = rows.slice((cur - 1) * PAGE, cur * PAGE);
          const count = (f: Filter) => sizes.filter(({ v }) => (f === "out" ? v.stock === 0 : f === "low" ? v.stock !== undefined && v.stock > 0 && v.stock <= low : v.stock === undefined)).length;
          return (
            <div className="space-y-6">
              {products.length === 0 && <ImportCard onDone={() => void reload()} />}
              <Card flush>
                <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
                    {(
                      [
                        ["all", `All ${sizes.length}`],
                        ["low", `Running low ${count("low")}`],
                        ["out", `Sold out ${count("out")}`],
                        ["uncounted", `Not counted ${count("uncounted")}`],
                      ] as const
                    ).map(([id, label]) => (
                      <button key={id} type="button" className="chip" data-active={filter === id} onClick={() => (setFilter(id), setPage(1))}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <label className="ml-auto block w-full sm:w-60">
                    <span className="sr-only">Search products</span>
                    <input className={`${smallInput} w-full`} type="search" placeholder="Search by name or code" value={query} onChange={(e) => (setQuery(e.target.value), setPage(1))} />
                  </label>
                </div>
                {rows.length === 0 ? (
                  <p className="p-8 text-center text-muted">Nothing to show here.</p>
                ) : (
                  <div className={tableWrap} tabIndex={0} role="region" aria-label="Table">
                    <table className="w-full min-w-[40rem] border-collapse">
                      <thead>
                        <tr>
                          <th className={th}>Product</th>
                          <th className={th}>Size</th>
                          <th className={th}>Price (Rs)</th>
                          <th className={th}>In stock</th>
                          <th className={th}>State</th>
                          <th className={th}>
                            <span className="sr-only">Save</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {shown.map(({ p, v }) => (
                          <StockRow
                            key={`${p.slug}-${v.id}`}
                            product={p}
                            variant={v}
                            low={low}
                            onSaved={(saved) => {
                              mutate((d) => ({ ...d, products: d.products.map((x) => (x.slug === saved.slug ? saved : x)) }));
                              notice.show("Saved.");
                            }}
                            onError={(m) => notice.show(m, true)}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <Pager page={cur} pages={pages} onPage={setPage} />
              </Card>
            </div>
          );
        }}
      </LoadGate>
      {notice.node}
    </AdminPage>
  );
}

function StockRow({ product, variant, low, onSaved, onError }: { product: ProductRow; variant: ProductRow["variants"][number]; low: number; onSaved: (p: ProductRow) => void; onError: (m: string) => void }) {
  const [price, setPrice] = useState(String(variant.price));
  const [stock, setStock] = useState(variant.stock === undefined ? "" : String(variant.stock));
  const [busy, setBusy] = useState(false);
  const nextPrice = Math.round(Number(price));
  const nextStock = stock.trim() === "" ? null : Math.round(Number(stock));
  const changed = nextPrice !== variant.price || (nextStock ?? undefined) !== variant.stock;
  const valid = Number.isFinite(nextPrice) && nextPrice >= 1 && (nextStock === null || (Number.isFinite(nextStock) && nextStock >= 0));
  const live = nextStock ?? variant.stock;

  async function save() {
    setBusy(true);
    const res = await adminApi.patchProduct(product.slug, { variants: [{ id: variant.id, price: nextPrice, stock: nextStock }] });
    setBusy(false);
    if (!res.ok) return onError(res.error);
    onSaved(res.data.product);
  }

  return (
    <tr className={rowCls}>
      <td className={td}>
        <Link href={`/product/${product.slug}`} className="font-semibold hover:underline">{product.name}</Link>
      </td>
      <td className={`${td} whitespace-nowrap text-muted`}>{variant.label}</td>
      <td className={td}>
        <input className={`${smallInput} w-28`} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} aria-label={`Price of ${product.name}, ${variant.label}`} />
        {variant.compareAt ? <span className="tnum ml-2 text-xs text-muted line-through">{formatPKR(variant.compareAt)}</span> : null}
      </td>
      <td className={td}>
        <input className={`${smallInput} w-24`} inputMode="numeric" value={stock} placeholder="not counted" onChange={(e) => setStock(e.target.value)} aria-label={`Stock of ${product.name}, ${variant.label}`} />
      </td>
      <td className={td}>{live === undefined ? <Pill>Not counted</Pill> : live === 0 ? <Pill tone="bad">Sold out</Pill> : live <= low ? <Pill tone="warn">{live} left</Pill> : <Pill tone="good">In stock</Pill>}</td>
      <td className={`${td} text-right`}>
        <SmallButton tone={changed ? "dark" : "default"} disabled={!changed || !valid || busy} onClick={() => void save()}>
          {busy ? "Saving" : "Save"}
        </SmallButton>
      </td>
    </tr>
  );
}
