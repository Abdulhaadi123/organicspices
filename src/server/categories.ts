import "server-only";
import * as z from "zod";
import type { Category } from "@/data/catalog";
import { db, rowsOf, valueOf } from "./db";
import { ApiError } from "./http";
import { isAllowedImage } from "./images";
import { revalidateShop } from "./shop";

export type CategoryDoc = Category & { order?: number };

export const CATEGORY_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const categoryInputSchema = z.object({
  /** only used when creating: the address of the shelf is fixed afterwards */
  id: z.string().trim().toLowerCase().regex(CATEGORY_ID, "Use lower-case letters, numbers and dashes.").max(40).optional(),
  name: z.string().trim().min(2, "Enter the shelf name.").max(60),
  short: z.string().trim().min(2, "Add a few words that describe the shelf.").max(80),
  intro: z.string().trim().min(10, "Write a sentence about the shelf.").max(400),
  image: z.string().trim().refine(isAllowedImage, "That picture address is not allowed."),
  wash: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #efe2c4."),
  hidden: z.boolean().default(false),
});
export type CategoryInput = z.infer<typeof categoryInputSchema>;

const cats = () => db().collection("categories");

export async function listCategories(): Promise<CategoryDoc[]> {
  return rowsOf<CategoryDoc>(await cats().get()).sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9));
}

/** Throws a friendly error when the shelf does not exist. */
export async function assertKnownCategory(id: string): Promise<void> {
  if (!(await cats().doc(id).get()).exists) throw new ApiError(422, "invalid", "That shelf does not exist. Choose one from the list.", { category: "That shelf does not exist. Choose one from the list." });
}

const slugify = (s: string) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 36);

export async function createCategory(input: CategoryInput): Promise<CategoryDoc> {
  const all = await listCategories();
  const id = input.id ?? slugify(input.name);
  if (!id || !CATEGORY_ID.test(id)) throw new ApiError(422, "invalid", "Enter a shelf name.", { name: "Enter a shelf name." });
  const doc: CategoryDoc = { id, name: input.name, short: input.short, intro: input.intro, image: input.image, wash: input.wash, hidden: input.hidden || undefined, order: all.reduce((n, c) => Math.max(n, c.order ?? 0), 0) + 1 };
  try {
    await cats().doc(id).create(doc as unknown as Record<string, unknown>);
  } catch (e) {
    if ((e as { code?: number }).code === 6) throw new ApiError(409, "exists", "There is already a shelf with that address.", { id: "There is already a shelf with that address." });
    throw e;
  }
  revalidateShop();
  return doc;
}

export async function updateCategory(id: string, input: CategoryInput): Promise<CategoryDoc> {
  const existing = valueOf<CategoryDoc>(await cats().doc(id).get());
  if (!existing) throw new ApiError(404, "not-found", "That shelf no longer exists.");
  const doc: CategoryDoc = { ...existing, name: input.name, short: input.short, intro: input.intro, image: input.image, wash: input.wash, hidden: input.hidden || undefined };
  await cats().doc(id).set(doc as unknown as Record<string, unknown>);
  revalidateShop();
  return doc;
}

/** Moves a shelf up or down the list. */
export async function moveCategory(id: string, direction: "up" | "down"): Promise<void> {
  const all = await listCategories();
  const i = all.findIndex((c) => c.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  await Promise.all(all.map((c, n) => (c.order === n + 1 ? null : cats().doc(c.id).update({ order: n + 1 }))));
  revalidateShop();
}

export async function deleteCategory(id: string): Promise<void> {
  if (!valueOf(await cats().doc(id).get())) throw new ApiError(404, "not-found", "That shelf no longer exists.");
  const used = await db().collection("products").where("category", "==", id).limit(1).get();
  if (!used.empty) throw new ApiError(409, "in-use", "Products are still on this shelf. Move them to another shelf first, or hide this one instead.");
  await cats().doc(id).delete();
  revalidateShop();
}
