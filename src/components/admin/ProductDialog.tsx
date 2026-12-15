"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { adminApi, type CategoryRow, type ProductForm, type ProductRow } from "@/lib/admin/api";
import { Dialog, FieldRow, SmallButton, inputCls } from "./ui";
import { PictureField } from "./PictureField";
import { ProductPicker } from "./ProductPicker";

const blank = (category: string): ProductForm => ({
  name: "",
  local: "",
  category,
  summary: "",
  description: [""],
  usage: [],
  pairsWith: [],
  ingredients: "",
  variants: [{ id: "100g", label: "100 g", price: 0, compareAt: null, stock: null }],
  contents: [],
  heat: null,
  isNew: true,
  pack: null,
  images: [],
  wash: "#ece4d6",
  published: true,
  sku: "",
});

const fromProduct = (p: ProductRow): ProductForm => ({
  slug: p.slug,
  name: p.name,
  local: p.local ?? "",
  category: p.category,
  summary: p.summary,
  description: p.description,
  usage: p.usage,
  pairsWith: p.pairsWith,
  ingredients: p.ingredients,
  variants: p.variants.map((v) => ({ id: v.id, label: v.label, price: v.price, compareAt: v.compareAt ?? null, stock: v.stock ?? null })),
  contents: p.contents ?? [],
  heat: p.heat ?? null,
  isNew: !!p.isNew,
  pack: p.pack ?? null,
  images: p.images,
  wash: p.wash,
  published: p.published !== false,
  sku: p.sku ?? "",
});

const num = (v: string): number | null => (v.trim() === "" ? null : Math.max(0, Math.round(Number(v) || 0)));

/** Add a product, or change one. Sizes carry their own price, old price and stock. */
export function ProductDialog({ product, categories, products, known, onClose, onSaved }: { product: ProductRow | "new" | null; categories: CategoryRow[]; products: ProductRow[]; known: string[]; onClose: () => void; onSaved: (p: ProductRow) => void }) {
  const editing = product && product !== "new" ? product : null;
  const [form, setForm] = useState<ProductForm>(() => (editing ? fromProduct(editing) : blank(categories[0]?.id ?? "whole")));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const items = useMemo(() => products.map((p) => ({ slug: p.slug, name: p.name })), [products]);
  const set = <K extends keyof ProductForm>(k: K, v: ProductForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const err = (k: string) => fields[k];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    const body: ProductForm = {
      ...form,
      local: form.local?.trim() || undefined,
      sku: form.sku?.trim() || undefined,
      description: form.description.map((s) => s.trim()).filter(Boolean),
      usage: form.usage.map((s) => s.trim()).filter(Boolean),
      variants: form.variants.map((v) => ({ ...v, id: v.id.trim().toLowerCase() })),
      slug: editing ? undefined : form.slug?.trim() || undefined,
    };
    const res = editing ? await adminApi.updateProduct(editing.slug, body) : await adminApi.createProduct(body);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      if (res.fields) setFields(res.fields);
      return;
    }
    onSaved(res.data.product);
  }

  const setVariant = (i: number, patch: Partial<ProductForm["variants"][number]>) => set("variants", form.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)));

  return (
    <Dialog open={!!product} onClose={onClose} title={editing ? `Edit ${editing.name}` : "Add a product"} wide>
      <form onSubmit={save} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldRow label="Name" error={err("name")}>
            <input className={inputCls} value={form.name} maxLength={100} onChange={(e) => set("name", e.target.value)} aria-invalid={!!err("name")} />
          </FieldRow>
          <FieldRow label="Urdu or local name (optional)" hint="Shown in italics under the name." error={err("local")}>
            <input className={inputCls} value={form.local ?? ""} maxLength={60} onChange={(e) => set("local", e.target.value)} />
          </FieldRow>
          <FieldRow label="Shelf" error={err("category")}>
            <select className="field" value={form.category} onChange={(e) => set("category", e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FieldRow>
          <FieldRow label="Stock code (optional)" error={err("sku")}>
            <input className={inputCls} value={form.sku ?? ""} maxLength={30} onChange={(e) => set("sku", e.target.value)} />
          </FieldRow>
          {!editing && (
            <FieldRow label="Page address (optional)" hint="Made from the name when left empty. It cannot be changed later." error={err("slug")}>
              <input className={inputCls} value={form.slug ?? ""} maxLength={80} onChange={(e) => set("slug", e.target.value)} placeholder="for example green-cardamom" />
            </FieldRow>
          )}
        </div>

        <FieldRow label="One line about it" hint="Shown on the product card. 160 characters at most." error={err("summary")}>
          <input className={inputCls} value={form.summary} maxLength={160} onChange={(e) => set("summary", e.target.value)} aria-invalid={!!err("summary")} />
        </FieldRow>
        <FieldRow label="Description" hint="Leave an empty line between paragraphs." error={err("description")}>
          <textarea className={inputCls} rows={5} value={form.description.join("\n\n")} onChange={(e) => set("description", e.target.value.split(/\n{2,}/))} aria-invalid={!!err("description")} />
        </FieldRow>
        <FieldRow label="How to use it (one idea per line)" error={err("usage")}>
          <textarea className={inputCls} rows={3} value={form.usage.join("\n")} onChange={(e) => set("usage", e.target.value.split("\n"))} />
        </FieldRow>
        <FieldRow label="What is inside" error={err("ingredients")}>
          <input className={inputCls} value={form.ingredients} maxLength={300} onChange={(e) => set("ingredients", e.target.value)} aria-invalid={!!err("ingredients")} />
        </FieldRow>

        <fieldset>
          <legend className="mb-1 text-sm font-bold">Sizes and prices</legend>
          <p className="mb-3 text-xs text-muted">Price in rupees. Leave stock empty if you do not want the shop to count this size. Set it to 0 to show Sold out.</p>
          <div className="space-y-3">
            {form.variants.map((v, i) => (
              <div key={i} className="grid grid-cols-2 gap-2 rounded-md border border-line bg-white p-3 sm:grid-cols-[1fr_1.2fr_1fr_1fr_1fr_auto]">
                <label className="text-xs font-bold">
                  Code
                  <input className={`${inputCls} mt-1`} value={v.id} maxLength={16} onChange={(e) => setVariant(i, { id: e.target.value })} placeholder="250g" />
                </label>
                <label className="text-xs font-bold">
                  Name shown
                  <input className={`${inputCls} mt-1`} value={v.label} maxLength={30} onChange={(e) => setVariant(i, { label: e.target.value })} placeholder="250 g" />
                </label>
                <label className="text-xs font-bold">
                  Price
                  <input className={`${inputCls} mt-1`} inputMode="numeric" value={v.price || ""} onChange={(e) => setVariant(i, { price: num(e.target.value) ?? 0 })} />
                </label>
                <label className="text-xs font-bold">
                  Old price
                  <input className={`${inputCls} mt-1`} inputMode="numeric" value={v.compareAt ?? ""} onChange={(e) => setVariant(i, { compareAt: num(e.target.value) })} />
                </label>
                <label className="text-xs font-bold">
                  Stock
                  <input className={`${inputCls} mt-1`} inputMode="numeric" value={v.stock ?? ""} onChange={(e) => setVariant(i, { stock: num(e.target.value) })} />
                </label>
                <button type="button" aria-label="Remove this size" disabled={form.variants.length === 1} onClick={() => set("variants", form.variants.filter((_, j) => j !== i))} className="col-span-2 grid h-10 place-items-center self-end rounded-md border border-line text-chilli-deep hover:bg-chilli-deep hover:text-white disabled:opacity-30 sm:col-span-1 sm:w-10">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          {(err("variants") || Object.keys(fields).some((k) => k.startsWith("variants."))) && (
            <p role="alert" className="mt-2 text-sm font-semibold text-chilli-deep">
              {err("variants") ?? Object.entries(fields).find(([k]) => k.startsWith("variants."))?.[1]}
            </p>
          )}
          <SmallButton className="mt-3" onClick={() => set("variants", [...form.variants, { id: "", label: "", price: 0, compareAt: null, stock: null }])} disabled={form.variants.length >= 12}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add a size
          </SmallButton>
        </fieldset>

        <PictureField value={form.images} onChange={(v) => set("images", v)} known={known} errors={err("images") ?? Object.entries(fields).find(([k]) => k.startsWith("images."))?.[1]} />

        <div className="grid gap-4 sm:grid-cols-3">
          <FieldRow label="Heat">
            <select className="field" value={form.heat ?? ""} onChange={(e) => set("heat", e.target.value === "" ? null : Number(e.target.value))}>
              <option value="">Not shown</option>
              <option value="0">Mild</option>
              <option value="1">Warm</option>
              <option value="2">Hot</option>
              <option value="3">Very hot</option>
            </select>
          </FieldRow>
          <FieldRow label="Packed in">
            <select className="field" value={form.pack ?? ""} onChange={(e) => set("pack", (e.target.value || null) as ProductForm["pack"])}>
              <option value="">Glass jar</option>
              <option value="pouch">Pouch</option>
              <option value="bottle">Bottle</option>
            </select>
          </FieldRow>
          <FieldRow label="Card colour">
            <input type="color" className="h-10 w-full cursor-pointer rounded-md border border-line bg-white p-1" value={form.wash ?? "#ece4d6"} onChange={(e) => set("wash", e.target.value)} aria-label="Card colour" />
          </FieldRow>
        </div>

        <ProductPicker label="Goes well with" items={items} value={form.pairsWith} onChange={(v) => set("pairsWith", v)} exclude={editing?.slug} hint="Shown as suggestions on the product page." />
        <ProductPicker label="Set contents (for gift sets only)" items={items} value={form.contents ?? []} onChange={(v) => set("contents", v)} exclude={editing?.slug} />

        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <label className="inline-flex items-center gap-2.5 font-semibold">
            <input type="checkbox" className="h-5 w-5 accent-[#c3271b]" checked={form.published} onChange={(e) => set("published", e.target.checked)} />
            Show on the shop
          </label>
          <label className="inline-flex items-center gap-2.5 font-semibold">
            <input type="checkbox" className="h-5 w-5 accent-[#c3271b]" checked={form.isNew} onChange={(e) => set("isNew", e.target.checked)} />
            Mark as new
          </label>
        </div>

        {error && (
          <p role="alert" className="rounded-md bg-[#f9e3df] px-3 py-2 text-sm font-semibold text-chilli-deep">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3 border-t border-line pt-5">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving" : editing ? "Save changes" : "Add product"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
