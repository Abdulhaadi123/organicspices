"use client";

import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi, useAdminResource, type ProductRow } from "@/lib/admin/api";
import { formatPKR } from "@/lib/format";
import { AdminPage, Card, ConfirmDialog, LoadGate, Pager, Pill, SmallButton, rowCls, smallInput, tableWrap, td, th, useNotice } from "./ui";
import { ImportCard } from "./ImportCard";
import { ProductDialog } from "./ProductDialog";

const PAGE = 20;

export function Products() {
  const load = useCallback(async () => {
    const [p, c] = await Promise.all([adminApi.products(), adminApi.categories()]);
    if (!p.ok) return p;
    if (!c.ok) return c;
    return { ok: true as const, data: { products: p.data.products, categories: c.data.categories } };
  }, []);
  const { state, reload, mutate } = useAdminResource(load);
  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<ProductRow | "new" | null>(null);
  const [removing, setRemoving] = useState<ProductRow | null>(null);
  const [busy, setBusy] = useState(false);
  const notice = useNotice();

  const known = useMemo(() => {
    if (state.status !== "ready") return [];
    return [...new Set(state.data.products.flatMap((p) => p.images.map((i) => i.src)))].sort();
  }, [state]);

  async function togglePublished(p: ProductRow) {
    const res = await adminApi.patchProduct(p.slug, { published: p.published === false });
    if (!res.ok) return notice.show(res.error, true);
    mutate((d) => ({ ...d, products: d.products.map((x) => (x.slug === p.slug ? res.data.product : x)) }));
    notice.show(res.data.product.published === false ? "Hidden from the shop." : "Now showing on the shop.");
  }

  async function remove() {
    if (!removing) return;
    setBusy(true);
    const res = await adminApi.removeProduct(removing.slug);
    setBusy(false);
    if (!res.ok) {
      notice.show(res.error, true);
      return setRemoving(null);
    }
    mutate((d) => ({ ...d, products: d.products.filter((x) => x.slug !== removing.slug) }));
    notice.show("Product deleted.");
    setRemoving(null);
  }

  return (
    <AdminPage
      title="Products"
      intro="Everything the shop sells. Changes show on the shop within a minute."
      actions={
        <SmallButton tone="red" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add a product
        </SmallButton>
      }
    >
      <LoadGate state={state} reload={reload}>
        {({ products, categories }) => {
          const q = query.trim().toLowerCase();
          const rows = products.filter((p) => (shelf === "all" || p.category === shelf) && (!q || `${p.name} ${p.local ?? ""} ${p.slug} ${p.sku ?? ""}`.toLowerCase().includes(q)));
          const pages = Math.max(1, Math.ceil(rows.length / PAGE));
          const cur = Math.min(page, pages);
          const shown = rows.slice((cur - 1) * PAGE, cur * PAGE);
          const nameOf = (id: string) => categories.find((c) => c.id === id)?.name ?? id;
          return (
            <div className="space-y-6">
              {products.length === 0 && <ImportCard onDone={() => void reload()} />}
              <Card flush>
                <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
                  <label className="block w-full sm:w-72">
                    <span className="sr-only">Search products</span>
                    <input className={`${smallInput} w-full`} type="search" placeholder="Search by name or code" value={query} onChange={(e) => (setQuery(e.target.value), setPage(1))} />
                  </label>
                  <label>
                    <span className="sr-only">Shelf</span>
                    <select className={smallInput} value={shelf} onChange={(e) => (setShelf(e.target.value), setPage(1))}>
                      <option value="all">All shelves</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p className="ml-auto text-sm text-muted">{rows.length} products</p>
                </div>
                {rows.length === 0 ? (
                  <p className="p-8 text-center text-muted">{products.length === 0 ? "No products in the database yet. Import the starter data above, or add your first product." : "No products match this."}</p>
                ) : (
                  <div className={tableWrap} tabIndex={0} role="region" aria-label="Table">
                    <table className="w-full min-w-[48rem] border-collapse">
                      <thead>
                        <tr>
                          <th className={th}>Product</th>
                          <th className={th}>Shelf</th>
                          <th className={th}>Sizes and prices</th>
                          <th className={th}>Shown</th>
                          <th className={`${th} text-right`}>
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {shown.map((p) => (
                          <tr key={p.slug} className={rowCls}>
                            <td className={td}>
                              <div className="flex items-center gap-3">
                                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-tile">
                                  {p.images[0] && <Image src={p.images[0].src} alt="" fill sizes="48px" className="object-cover" unoptimized={p.images[0].src.startsWith("http")} />}
                                </div>
                                <div className="min-w-0">
                                  <Link href={`/product/${p.slug}`} className="block truncate font-bold hover:underline">{p.name}</Link>
                                  {p.local && <span className="block truncate font-serif text-sm italic text-muted">{p.local}</span>}
                                </div>
                              </div>
                            </td>
                            <td className={`${td} text-muted`}>{nameOf(p.category)}</td>
                            <td className={`${td} tnum text-sm`}>
                              {p.variants.map((v) => (
                                <span key={v.id} className="mr-3 inline-block whitespace-nowrap">
                                  {v.label} {formatPKR(v.price)}
                                  {v.stock !== undefined && <span className={v.stock === 0 ? "ml-1 font-bold text-chilli-deep" : "ml-1 text-muted"}>({v.stock})</span>}
                                </span>
                              ))}
                            </td>
                            <td className={td}>
                              <button type="button" onClick={() => void togglePublished(p)} aria-label={p.published === false ? `Show ${p.name} on the shop` : `Hide ${p.name} from the shop`}>
                                <Pill tone={p.published === false ? "neutral" : "good"}>{p.published === false ? "Hidden" : "Showing"}</Pill>
                              </button>
                            </td>
                            <td className={`${td} whitespace-nowrap text-right`}>
                              <button type="button" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`} className="mr-1.5 inline-grid h-9 w-9 place-items-center rounded-md border border-line hover:border-ink">
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button type="button" onClick={() => setRemoving(p)} aria-label={`Delete ${p.name}`} className="inline-grid h-9 w-9 place-items-center rounded-md border border-line text-chilli-deep hover:bg-chilli-deep hover:text-white">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <Pager page={cur} pages={pages} onPage={setPage} />
              </Card>
              {editing && (
                <ProductDialog
                  key={editing === "new" ? "new" : editing.slug}
                  product={editing}
                  categories={categories}
                  products={products}
                  known={known}
                  onClose={() => setEditing(null)}
                  onSaved={(saved) => {
                    mutate((d) => ({ ...d, products: d.products.some((x) => x.slug === saved.slug) ? d.products.map((x) => (x.slug === saved.slug ? saved : x)) : [...d.products, saved] }));
                    notice.show(editing === "new" ? "Product added." : "Changes saved.");
                    setEditing(null);
                  }}
                />
              )}
            </div>
          );
        }}
      </LoadGate>
      <ConfirmDialog open={!!removing} title="Delete this product?" text={<p>{removing?.name} will be removed from the shop for good. Orders already placed keep their copy. To hide it for a while instead, close this and use Hidden.</p>} confirmLabel="Delete product" onConfirm={() => void remove()} onClose={() => setRemoving(null)} busy={busy} />
      {notice.node}
    </AdminPage>
  );
}
