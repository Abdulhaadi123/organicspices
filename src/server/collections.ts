import "server-only";
import * as z from "zod";
import type { Collection } from "@/data/catalog";
import { db, rowsOf, valueOf } from "./db";
import { ApiError } from "./http";
import { isAllowedImage } from "./images";
import { revalidateShop } from "./shop";

export type CollectionDoc = Collection & { order?: number };

export const collectionInputSchema = z.object({
  /** only used when creating: the address of the page is fixed afterwards */
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lower-case letters, numbers and dashes.").max(50).optional(),
  name: z.string().trim().min(2, "Enter the collection name.").max(60),
  summary: z.string().trim().min(2, "Add a few words that describe it.").max(80),
  intro: z.string().trim().min(10, "Write a sentence about the collection.").max(400),
  products: z.array(z.string().max(80)).max(40),
  image: z.string().trim().refine(isAllowedImage, "That picture address is not allowed."),
  wash: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #efe2c4."),
  hidden: z.boolean().default(false),
});
export type CollectionInput = z.infer<typeof collectionInputSchema>;

const cols = () => db().collection("collections");

export async function listCollections(): Promise<CollectionDoc[]> {
  return rowsOf<CollectionDoc>(await cols().get()).sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9));
}

const slugify = (s: string) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 46);

async function assertKnownProducts(slugs: string[]): Promise<void> {
  const known = new Set((await db().collection("products").get()).docs.map((d) => d.id));
  const missing = slugs.find((s) => !known.has(s));
  if (missing) throw new ApiError(422, "invalid", `There is no product called "${missing}".`, { products: `There is no product called "${missing}".` });
}

export async function createCollection(input: CollectionInput): Promise<CollectionDoc> {
  await assertKnownProducts(input.products);
  const all = await listCollections();
  const slug = input.slug ?? slugify(input.name);
  if (!slug) throw new ApiError(422, "invalid", "Enter a collection name.", { name: "Enter a collection name." });
  const doc: CollectionDoc = { slug, name: input.name, summary: input.summary, intro: input.intro, products: [...new Set(input.products)], image: input.image, wash: input.wash, hidden: input.hidden || undefined, order: all.reduce((n, c) => Math.max(n, c.order ?? 0), 0) + 1 };
  try {
    await cols().doc(slug).create(doc as unknown as Record<string, unknown>);
  } catch (e) {
    if ((e as { code?: number }).code === 6) throw new ApiError(409, "exists", "There is already a collection with that address.", { slug: "There is already a collection with that address." });
    throw e;
  }
  revalidateShop();
  return doc;
}

export async function updateCollection(slug: string, input: CollectionInput): Promise<CollectionDoc> {
  const existing = valueOf<CollectionDoc>(await cols().doc(slug).get());
  if (!existing) throw new ApiError(404, "not-found", "That collection no longer exists.");
  await assertKnownProducts(input.products);
  const doc: CollectionDoc = { ...existing, name: input.name, summary: input.summary, intro: input.intro, products: [...new Set(input.products)], image: input.image, wash: input.wash, hidden: input.hidden || undefined };
  await cols().doc(slug).set(doc as unknown as Record<string, unknown>);
  revalidateShop();
  return doc;
}

export async function moveCollection(slug: string, direction: "up" | "down"): Promise<void> {
  const all = await listCollections();
  const i = all.findIndex((c) => c.slug === slug);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  await Promise.all(all.map((c, n) => (c.order === n + 1 ? null : cols().doc(c.slug).update({ order: n + 1 }))));
  revalidateShop();
}

export async function deleteCollection(slug: string): Promise<void> {
  if (!valueOf(await cols().doc(slug).get())) throw new ApiError(404, "not-found", "That collection no longer exists.");
  await cols().doc(slug).delete();
  revalidateShop();
}
