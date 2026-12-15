"use client";

import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi, useAdminResource, type CategoryForm, type CategoryRow } from "@/lib/admin/api";
import { AdminPage, Card, ConfirmDialog, Dialog, FieldRow, LoadGate, Pill, SmallButton, inputCls, useNotice } from "./ui";
import { SingleImage } from "./SingleImage";
import { ImportCard } from "./ImportCard";

const blank: CategoryForm = { name: "", short: "", intro: "", image: "/categories/whole.webp", wash: "#efe2c4", hidden: false };

export function Categories() {
  const load = useCallback(async () => {
    const [c, p] = await Promise.all([adminApi.categories(), adminApi.products()]);
    if (!c.ok) return c;
    return { ok: true as const, data: { categories: c.data.categories, products: p.ok ? p.data.products : [] } };
  }, []);
  const { state, reload, mutate } = useAdminResource(load);
  const [editing, setEditing] = useState<CategoryRow | "new" | null>(null);
  const [removing, setRemoving] = useState<CategoryRow | null>(null);
  const [busy, setBusy] = useState(false);
  const notice = useNotice();

  async function move(id: string, direction: "up" | "down") {
    const res = await adminApi.moveCategory(id, direction);
    if (!res.ok) return notice.show(res.error, true);
    mutate((d) => ({ ...d, categories: res.data.categories }));
  }
  async function remove() {
    if (!removing) return;
    setBusy(true);
    const res = await adminApi.removeCategory(removing.id);
    setBusy(false);
    if (!res.ok) notice.show(res.error, true);
    else {
      mutate((d) => ({ ...d, categories: d.categories.filter((c) => c.id !== removing.id) }));
      notice.show("Shelf deleted.");
    }
    setRemoving(null);
  }

  return (
    <AdminPage
      title="Shelves"
      intro="The groups shoppers browse by: whole spices, daal, ghee and so on. Move them up or down to change their order in the menu."
      actions={
        <SmallButton tone="red" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add a shelf
        </SmallButton>
      }
    >
      <LoadGate state={state} reload={reload}>
        {({ categories, products }) => (
          <div className="space-y-6">
            {categories.length === 0 && <ImportCard onDone={() => void reload()} />}
            <Card flush>
              <ul>
                {categories.map((c, i) => {
                  const n = products.filter((p) => p.category === c.id).length;
                  return (
                    <li key={c.id} className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-3 first:border-t-0">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded" style={{ background: c.wash }}>
                        <Image src={c.image} alt="" fill sizes="56px" className="object-cover" unoptimized={c.image.startsWith("http")} />
                      </div>
                      <div className="min-w-0 flex-1 basis-48">
                        <p className="font-bold">
                          {c.name} {c.hidden && <Pill>Hidden</Pill>}
                        </p>
                        <p className="truncate text-sm text-muted">{c.short} · {n} {n === 1 ? "product" : "products"}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button type="button" disabled={i === 0} onClick={() => void move(c.id, "up")} aria-label={`Move ${c.name} up`} className="grid h-9 w-9 place-items-center rounded-md border border-line hover:border-ink disabled:opacity-30">
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button type="button" disabled={i === categories.length - 1} onClick={() => void move(c.id, "down")} aria-label={`Move ${c.name} down`} className="grid h-9 w-9 place-items-center rounded-md border border-line hover:border-ink disabled:opacity-30">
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
                  );
                })}
              </ul>
            </Card>
            {editing && (
              <CategoryDialog
                key={editing === "new" ? "new" : editing.id}
                category={editing}
                known={[...new Set([...categories.map((c) => c.image), ...products.flatMap((p) => p.images.map((i) => i.src))])].sort()}
                onClose={() => setEditing(null)}
                onSaved={(saved) => {
                  mutate((d) => ({ ...d, categories: d.categories.some((c) => c.id === saved.id) ? d.categories.map((c) => (c.id === saved.id ? saved : c)) : [...d.categories, saved] }));
                  notice.show(editing === "new" ? "Shelf added." : "Changes saved.");
                  setEditing(null);
                }}
              />
            )}
          </div>
        )}
      </LoadGate>
      <ConfirmDialog open={!!removing} title="Delete this shelf?" text={<p>{removing?.name} will be removed. A shelf that still has products cannot be deleted: move or delete those products first, or hide the shelf instead.</p>} confirmLabel="Delete shelf" onConfirm={() => void remove()} onClose={() => setRemoving(null)} busy={busy} />
      {notice.node}
    </AdminPage>
  );
}

function CategoryDialog({ category, known, onClose, onSaved }: { category: CategoryRow | "new"; known: string[]; onClose: () => void; onSaved: (c: CategoryRow) => void }) {
  const editing = category === "new" ? null : category;
  const [form, setForm] = useState<CategoryForm>(() => (editing ? { id: editing.id, name: editing.name, short: editing.short, intro: editing.intro, image: editing.image, wash: editing.wash, hidden: !!editing.hidden } : blank));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const set = <K extends keyof CategoryForm>(k: K, v: CategoryForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const picks = useMemo(() => known, [known]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    const res = editing ? await adminApi.updateCategory(editing.id, form) : await adminApi.createCategory({ ...form, id: form.id?.trim() || undefined });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      if (res.fields) setFields(res.fields);
      return;
    }
    onSaved(res.data.category);
  }

  return (
    <Dialog open onClose={onClose} title={editing ? `Edit ${editing.name}` : "Add a shelf"}>
      <form onSubmit={save} noValidate className="space-y-4">
        <FieldRow label="Name" error={fields.name}>
          <input className={inputCls} value={form.name} maxLength={60} onChange={(e) => set("name", e.target.value)} aria-invalid={!!fields.name} />
        </FieldRow>
        <FieldRow label="A few words under the name" error={fields.short}>
          <input className={inputCls} value={form.short} maxLength={80} onChange={(e) => set("short", e.target.value)} aria-invalid={!!fields.short} />
        </FieldRow>
        <FieldRow label="Introduction at the top of the shelf" error={fields.intro}>
          <textarea className={inputCls} rows={3} value={form.intro} maxLength={400} onChange={(e) => set("intro", e.target.value)} aria-invalid={!!fields.intro} />
        </FieldRow>
        {!editing && (
          <FieldRow label="Page address (optional)" hint="Made from the name when empty. It cannot be changed later." error={fields.id}>
            <input className={inputCls} value={form.id ?? ""} maxLength={40} onChange={(e) => set("id", e.target.value)} />
          </FieldRow>
        )}
        <SingleImage value={form.image} onChange={(v) => set("image", v)} known={picks} error={fields.image} />
        <FieldRow label="Card colour" error={fields.wash}>
          <input type="color" className="h-10 w-24 cursor-pointer rounded-md border border-line bg-white p-1" value={form.wash} onChange={(e) => set("wash", e.target.value)} aria-label="Card colour" />
        </FieldRow>
        <label className="inline-flex items-center gap-2.5 font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-[#c3271b]" checked={form.hidden} onChange={(e) => set("hidden", e.target.checked)} />
          Hide this shelf from the shop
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
