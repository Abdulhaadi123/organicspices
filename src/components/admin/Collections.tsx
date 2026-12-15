"use client";

import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi, useAdminResource, type CollectionForm, type CollectionRow } from "@/lib/admin/api";
import { AdminPage, Card, ConfirmDialog, Dialog, FieldRow, LoadGate, Pill, SmallButton, inputCls, useNotice } from "./ui";
import { ImportCard } from "./ImportCard";
import { ProductPicker } from "./ProductPicker";
import { SingleImage } from "./SingleImage";

const blank: CollectionForm = { name: "", summary: "", intro: "", products: [], image: "/products/masala-box.webp", wash: "#efe2c4", hidden: false };

export function Collections() {
  const load = useCallback(async () => {
    const [c, p] = await Promise.all([adminApi.collections(), adminApi.products()]);
    if (!c.ok) return c;
    return { ok: true as const, data: { collections: c.data.collections, products: p.ok ? p.data.products : [] } };
  }, []);
  const { state, reload, mutate } = useAdminResource(load);
  const [editing, setEditing] = useState<CollectionRow | "new" | null>(null);
  const [removing, setRemoving] = useState<CollectionRow | null>(null);
  const [busy, setBusy] = useState(false);
  const notice = useNotice();

  async function move(slug: string, direction: "up" | "down") {
    const res = await adminApi.moveCollection(slug, direction);
    if (!res.ok) return notice.show(res.error, true);
    mutate((d) => ({ ...d, collections: res.data.collections }));
  }
  async function remove() {
    if (!removing) return;
    setBusy(true);
    const res = await adminApi.removeCollection(removing.slug);
    setBusy(false);
    if (!res.ok) notice.show(res.error, true);
    else {
      mutate((d) => ({ ...d, collections: d.collections.filter((c) => c.slug !== removing.slug) }));
      notice.show("Collection deleted.");
    }
    setRemoving(null);
  }

  return (
    <AdminPage
      title="Collections"
      intro="Hand picked groups of products, like Ramadan baskets or everything for biryani. A product can be in many collections."
      actions={
        <SmallButton tone="red" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add a collection
        </SmallButton>
      }
    >
      <LoadGate state={state} reload={reload}>
        {({ collections, products }) => (
          <div className="space-y-6">
            {collections.length === 0 && <ImportCard onDone={() => void reload()} />}
            <Card flush>
              <ul>
                {collections.map((c, i) => (
                  <li key={c.slug} className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-3 first:border-t-0">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded" style={{ background: c.wash }}>
                      <Image src={c.image} alt="" fill sizes="56px" className="object-cover" unoptimized={c.image.startsWith("http")} />
                    </div>
                    <div className="min-w-0 flex-1 basis-48">
                      <p className="font-bold">
                        {c.name} {c.hidden && <Pill>Hidden</Pill>}
                      </p>
                      <p className="truncate text-sm text-muted">{c.summary} · {c.products.length} {c.products.length === 1 ? "product" : "products"}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" disabled={i === 0} onClick={() => void move(c.slug, "up")} aria-label={`Move ${c.name} up`} className="grid h-9 w-9 place-items-center rounded-md border border-line hover:border-ink disabled:opacity-30">
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button type="button" disabled={i === collections.length - 1} onClick={() => void move(c.slug, "down")} aria-label={`Move ${c.name} down`} className="grid h-9 w-9 place-items-center rounded-md border border-line hover:border-ink disabled:opacity-30">
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setEditing(c)} aria-label={`Edit ${c.name}`} className="grid h-9 w-9 place-items-center rounded-md border border-line hover:border-ink">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setRemoving(c)} aria-label={`Delete ${c.name}`} className="grid h-9 w-9 place-items-center rounded-md border border-line text-chilli-deep hover:bg-chilli-deep hover:text-white">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
            {editing && (
              <CollectionDialog
                key={editing === "new" ? "new" : editing.slug}
                collection={editing}
                products={products.map((p) => ({ slug: p.slug, name: p.name }))}
                known={[...new Set([...collections.map((c) => c.image), ...products.flatMap((p) => p.images.map((i) => i.src))])].sort()}
                onClose={() => setEditing(null)}
                onSaved={(saved) => {
                  mutate((d) => ({ ...d, collections: d.collections.some((c) => c.slug === saved.slug) ? d.collections.map((c) => (c.slug === saved.slug ? saved : c)) : [...d.collections, saved] }));
                  notice.show(editing === "new" ? "Collection added." : "Changes saved.");
                  setEditing(null);
                }}
              />
            )}
          </div>
        )}
      </LoadGate>
      <ConfirmDialog open={!!removing} title="Delete this collection?" text={<p>{removing?.name} will be removed. The products in it stay on the shop.</p>} confirmLabel="Delete collection" onConfirm={() => void remove()} onClose={() => setRemoving(null)} busy={busy} />
      {notice.node}
    </AdminPage>
  );
}

function CollectionDialog({ collection, products, known, onClose, onSaved }: { collection: CollectionRow | "new"; products: { slug: string; name: string }[]; known: string[]; onClose: () => void; onSaved: (c: CollectionRow) => void }) {
  const editing = collection === "new" ? null : collection;
  const [form, setForm] = useState<CollectionForm>(() => (editing ? { slug: editing.slug, name: editing.name, summary: editing.summary, intro: editing.intro, products: editing.products, image: editing.image, wash: editing.wash, hidden: !!editing.hidden } : blank));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const set = <K extends keyof CollectionForm>(k: K, v: CollectionForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const picks = useMemo(() => known, [known]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    const res = editing ? await adminApi.updateCollection(editing.slug, form) : await adminApi.createCollection({ ...form, slug: form.slug?.trim() || undefined });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      if (res.fields) setFields(res.fields);
      return;
    }
    onSaved(res.data.collection);
  }

  return (
    <Dialog open onClose={onClose} title={editing ? `Edit ${editing.name}` : "Add a collection"} wide>
      <form onSubmit={save} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldRow label="Name" error={fields.name}>
            <input className={inputCls} value={form.name} maxLength={60} onChange={(e) => set("name", e.target.value)} aria-invalid={!!fields.name} />
          </FieldRow>
          <FieldRow label="A few words under the name" error={fields.summary}>
            <input className={inputCls} value={form.summary} maxLength={80} onChange={(e) => set("summary", e.target.value)} aria-invalid={!!fields.summary} />
          </FieldRow>
        </div>
        <FieldRow label="Introduction at the top of the page" error={fields.intro}>
          <textarea className={inputCls} rows={3} value={form.intro} maxLength={400} onChange={(e) => set("intro", e.target.value)} aria-invalid={!!fields.intro} />
        </FieldRow>
        {!editing && (
          <FieldRow label="Page address (optional)" hint="Made from the name when empty. It cannot be changed later." error={fields.slug}>
            <input className={inputCls} value={form.slug ?? ""} maxLength={50} onChange={(e) => set("slug", e.target.value)} />
          </FieldRow>
        )}
        <ProductPicker label="Products in this collection" items={products} value={form.products} onChange={(v) => set("products", v)} hint="They show in the order you add them." />
        {fields.products && (
          <p role="alert" className="text-sm font-semibold text-chilli-deep">
            {fields.products}
          </p>
        )}
        <SingleImage value={form.image} onChange={(v) => set("image", v)} known={picks} error={fields.image} />
        <FieldRow label="Card colour" error={fields.wash}>
          <input type="color" className="h-10 w-24 cursor-pointer rounded-md border border-line bg-white p-1" value={form.wash} onChange={(e) => set("wash", e.target.value)} aria-label="Card colour" />
        </FieldRow>
        <label className="inline-flex items-center gap-2.5 font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-[#c3271b]" checked={form.hidden} onChange={(e) => set("hidden", e.target.checked)} />
          Hide this collection from the shop
        </label>
        {error && (
          <p role="alert" className="rounded-md bg-[#f9e3df] px-3 py-2 text-sm font-semibold text-chilli-deep">
            {error}
          </p>
        )}
        <div className="flex gap-3 border-t border-line pt-4">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving" : "Save"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
