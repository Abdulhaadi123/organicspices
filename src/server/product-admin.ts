import "server-only";
import * as z from "zod";
import type { Product } from "@/data/products";
import { SHELF_WASH } from "@/data/grocery";
import { db, rowsOf, valueOf } from "./db";
import { ApiError } from "./http";
import { isAllowedImage } from "./images";
import { assertKnownCategory } from "./categories";
import { revalidateShop } from "./shop";

/** A product as the admin stores it: the shop's product, plus its place in the list. */
export type ProductDoc = Product & { order?: number };

const int = (min: number, max: number) =>
  z
    .number("Enter a number.")
    .int("Use a whole number, without decimals.")
    .min(min, min <= 0 ? "This cannot be below 0." : `Enter ${min.toLocaleString("en")} or more.`)
    .max(max, `Use ${max.toLocaleString("en")} or less.`);
const slugRule = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lower-case letters, numbers and dashes.").max(80);
const lines = (max: number, each = 600) => z.array(z.string().trim().min(1).max(each)).max(max);
const optional = (max: number) => z.string().trim().max(max).optional().or(z.literal("").transform(() => undefined));

const variantSchema = z
  .object({
    id: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,16}$/, "Use a short code like 250g or 1l."),
    label: z.string().trim().min(1, "Give each size a name, like 250 g.").max(30),
    price: int(1, 10_000_000),
    compareAt: int(1, 10_000_000).nullish(),
    stock: int(0, 1_000_000).nullish(),
  })
  .refine((v) => v.compareAt == null || v.compareAt > v.price, { message: "The old price must be higher than the price.", path: ["compareAt"] });

export const productInputSchema = z.object({
  /** only used when creating: the address of the product page is fixed afterwards */
  slug: slugRule.optional(),
  name: z.string().trim().min(2, "Enter the product name.").max(100),
  local: optional(60),
  category: z.string().trim().min(1, "Choose a shelf.").max(40),
  summary: z.string().trim().min(3, "Add a short line about it.").max(160),
  description: lines(8, 1200).min(1, "Write a sentence or two about the product."),
  usage: lines(8, 200),
  pairsWith: z.array(slugRule).max(12),
  ingredients: z.string().trim().min(2, "List what is inside.").max(300),
  variants: z.array(variantSchema).min(1, "Add at least one size.").max(12),
  contents: z.array(slugRule).max(12).optional(),
  heat: int(0, 3).nullish(),
  isNew: z.boolean().default(false),
  pack: z.enum(["pouch", "bottle"]).nullish(),
  images: z
    .array(z.object({ src: z.string().trim().refine(isAllowedImage, "That picture address is not allowed."), alt: z.string().trim().min(2, "Describe the picture in a few words.").max(160) }))
    .min(1, "Add at least one picture.")
    .max(8),
  wash: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  published: z.boolean().default(true),
  sku: optional(30),
});
export type ProductInput = z.infer<typeof productInputSchema>;

/** Small changes from the products and stock tables. */
export const productQuickSchema = z
  .object({
    published: z.boolean(),
    /** a size's price and stock, by its id */
    variants: z.array(z.object({ id: z.string().max(16), price: int(1, 10_000_000).optional(), stock: int(0, 1_000_000).nullish() })).max(12),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Nothing to change.");
export type ProductQuick = z.infer<typeof productQuickSchema>;

const products = () => db().collection("products");

export async function adminListProducts(): Promise<ProductDoc[]> {
  const snap = await products().get();
  return rowsOf<ProductDoc>(snap).sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9));
}

export async function getProductDoc(slug: string): Promise<ProductDoc | null> {
  return valueOf<ProductDoc>(await products().doc(slug).get());
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);

function build(input: ProductInput, slug: string, existing: ProductDoc | null, order: number): ProductDoc {
  const now = new Date().toISOString();
  const seen = new Set<string>();
  for (const v of input.variants) {
    if (seen.has(v.id)) throw new ApiError(422, "invalid", "Each size needs its own code.", { variants: "Each size needs its own code." });
    seen.add(v.id);
  }
  const doc: ProductDoc = {
    ...(existing ?? {}),
    slug,
    name: input.name,
    local: input.local,
    category: input.category,
    summary: input.summary,
    description: input.description,
    usage: input.usage,
    pairsWith: input.pairsWith.filter((s) => s !== slug),
    ingredients: input.ingredients,
    variants: input.variants.map((v) => ({ id: v.id, label: v.label, price: v.price, ...(v.compareAt ? { compareAt: v.compareAt } : {}), ...(v.stock != null ? { stock: v.stock } : {}) })),
    contents: input.contents?.length ? input.contents : undefined,
    heat: (input.heat ?? undefined) as Product["heat"],
    isNew: input.isNew || undefined,
    pack: input.pack ?? undefined,
    images: input.images,
    wash: input.wash ?? existing?.wash ?? SHELF_WASH[input.category] ?? "#ece4d6",
    published: input.published,
    sku: input.sku ?? existing?.sku,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    order,
  };
  return doc;
}

async function assertKnownProducts(slugs: string[], field: string): Promise<void> {
  for (const s of slugs) {
    if (!(await products().doc(s).get()).exists) throw new ApiError(422, "invalid", `There is no product called "${s}".`, { [field]: `There is no product called "${s}".` });
  }
}

export async function createProduct(input: ProductInput): Promise<ProductDoc> {
  await assertKnownCategory(input.category);
  await assertKnownProducts([...input.pairsWith, ...(input.contents ?? [])], "pairsWith");
  const base = input.slug ?? slugify(input.name);
  if (!base) throw new ApiError(422, "invalid", "Enter a product name.", { name: "Enter a product name." });
  const all = await adminListProducts();
  const order = all.reduce((n, p) => Math.max(n, p.order ?? 0), 0) + 1;
  let slug = base;
  for (let n = 2; all.some((p) => p.slug === slug) && n < 60; n++) slug = `${base}-${n}`;
  const doc = build(input, slug, null, order);
  try {
    await products().doc(slug).create(doc as unknown as Record<string, unknown>);
  } catch (e) {
    if ((e as { code?: number }).code === 6) throw new ApiError(409, "exists", "There is already a product with that address.", { slug: "There is already a product with that address." });
    throw e;
  }
  revalidateShop();
  return doc;
}

export async function updateProduct(slug: string, input: ProductInput): Promise<ProductDoc> {
  const existing = await getProductDoc(slug);
  if (!existing) throw new ApiError(404, "not-found", "That product no longer exists.");
  await assertKnownCategory(input.category);
  await assertKnownProducts([...input.pairsWith, ...(input.contents ?? [])], "pairsWith");
  const doc = build(input, slug, existing, existing.order ?? 1e6);
  await products().doc(slug).set(doc as unknown as Record<string, unknown>);
  revalidateShop();
  return doc;
}

export async function quickUpdateProduct(slug: string, change: ProductQuick): Promise<ProductDoc> {
  const existing = await getProductDoc(slug);
  if (!existing) throw new ApiError(404, "not-found", "That product no longer exists.");
  const next: ProductDoc = { ...existing, updatedAt: new Date().toISOString() };
  if (change.published !== undefined) next.published = change.published;
  if (change.variants) {
    next.variants = existing.variants.map((v) => {
      const c = change.variants!.find((x) => x.id === v.id);
      if (!c) return v;
      const out = { ...v };
      if (c.price !== undefined) {
        out.price = c.price;
        if (out.compareAt !== undefined && out.compareAt <= c.price) delete out.compareAt;
      }
      if (c.stock !== undefined) {
        if (c.stock === null) delete out.stock;
        else out.stock = c.stock;
      }
      return out;
    });
  }
  await products().doc(slug).set(next as unknown as Record<string, unknown>);
  revalidateShop();
  return next;
}

export async function deleteProduct(slug: string): Promise<void> {
  if (!(await getProductDoc(slug))) throw new ApiError(404, "not-found", "That product no longer exists.");
  await products().doc(slug).delete();
  revalidateShop();
}
