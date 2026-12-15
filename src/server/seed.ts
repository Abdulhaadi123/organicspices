import "server-only";
import { DEFAULT_CATEGORIES, DEFAULT_COLLECTIONS } from "@/data/catalog";
import { CONTENT_KEYS, DEFAULT_CONTENT } from "@/data/content";
import { DEFAULT_PRODUCTS } from "@/data/products";
import { DEFAULT_SETTINGS } from "@/data/settings";
import { db, valueOf } from "./db";
import { revalidateShop } from "./shop";

export interface ImportOptions {
  /** sample stock given to every size (the owner then sets the real numbers); 0 leaves stock uncounted */
  stock: number;
  /** replace products that already exist with the starter version (this throws away edits made in the admin) */
  overwrite: boolean;
}

export interface ImportResult {
  products: { created: number; skipped: number; replaced: number };
  categories: { created: number; skipped: number };
  collections: { created: number; skipped: number };
  coupons: { created: number; skipped: number };
  content: { created: number; skipped: number };
  settingsCreated: boolean;
}

/** Runs the given writes a few at a time, so a hundred writes do not all go out at once. */
async function inChunks<T>(items: T[], size: number, fn: (item: T) => Promise<void>): Promise<void> {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(fn));
}

/** Sample offers, given only on the first import. The owner can edit or delete them. */
const STARTER_COUPONS = [
  { code: "WELCOME10", label: "10% off your first order", type: "percent" as const, value: 10, minSubtotal: 1500, maxDiscount: 500, active: true },
  { code: "FREESHIP", label: "Free delivery on any order over Rs. 1,000", type: "free-shipping" as const, value: 0, minSubtotal: 1000, active: true },
];

/**
 * Copies the catalogue built into the code into the database: the products, shelves, collections, page texts, default settings and
 * two sample coupons. Safe to run again: anything already there is left alone unless `overwrite` is on, so it never
 * undoes the admin's edits. Until this has run, the shop keeps showing the built-in catalogue.
 */
export async function importStarterData(opts: ImportOptions, by = "admin"): Promise<ImportResult> {
  const firestore = db();
  const now = new Date().toISOString();
  const result: ImportResult = {
    products: { created: 0, skipped: 0, replaced: 0 },
    categories: { created: 0, skipped: 0 },
    collections: { created: 0, skipped: 0 },
    coupons: { created: 0, skipped: 0 },
    content: { created: 0, skipped: 0 },
    settingsCreated: false,
  };

  await inChunks(DEFAULT_CATEGORIES.map((c, i) => ({ c, i })), 10, async ({ c, i }) => {
    const ref = firestore.collection("categories").doc(c.id);
    if ((await ref.get()).exists) return void result.categories.skipped++;
    await ref.set({ ...c, order: i + 1 });
    result.categories.created++;
  });

  await inChunks(DEFAULT_COLLECTIONS.map((c, i) => ({ c, i })), 10, async ({ c, i }) => {
    const ref = firestore.collection("collections").doc(c.slug);
    if ((await ref.get()).exists) return void result.collections.skipped++;
    await ref.set({ ...c, order: i + 1 });
    result.collections.created++;
  });

  await inChunks(DEFAULT_PRODUCTS.map((p, i) => ({ p, i })), 10, async ({ p, i }) => {
    const ref = firestore.collection("products").doc(p.slug);
    const had = (await ref.get()).exists;
    if (had && !opts.overwrite) return void result.products.skipped++;
    const variants = p.variants.map((v) => ({ ...v, ...(opts.stock > 0 ? { stock: opts.stock } : {}) }));
    await ref.set({ ...p, variants, published: true, sku: `OS-${String(i + 1).padStart(3, "0")}`, createdAt: now, updatedAt: now, order: i + 1 });
    if (had) result.products.replaced++;
    else result.products.created++;
  });

  for (const c of STARTER_COUPONS) {
    const ref = firestore.collection("coupons").doc(c.code);
    if ((await ref.get()).exists) {
      result.coupons.skipped++;
    } else {
      await ref.set({ ...c, usageCount: 0, createdAt: now });
      result.coupons.created++;
    }
  }

  // the page texts (home, about, FAQ, delivery, returns, privacy, terms, footer): a copy of the built-in text, never over one the owner saved
  for (const key of CONTENT_KEYS) {
    const ref = firestore.collection("content").doc(key);
    if ((await ref.get()).exists) {
      result.content.skipped++;
    } else {
      await ref.set({ value: structuredClone(DEFAULT_CONTENT[key]), updatedAt: now });
      result.content.created++;
    }
  }

  const settingsRef = firestore.collection("settings").doc("store");
  if (!(await settingsRef.get()).exists) {
    await settingsRef.set(DEFAULT_SETTINGS as unknown as Record<string, unknown>);
    result.settingsCreated = true;
  }

  await firestore.collection("meta").doc("import").set({ importedAt: now, by, stock: opts.stock, overwrite: opts.overwrite, ...result });
  revalidateShop();
  return result;
}

/** Has the starter data been imported? */
export async function importStatus(): Promise<{ imported: boolean; at?: string }> {
  const meta = valueOf<{ importedAt: string }>(await db().collection("meta").doc("import").get());
  return meta ? { imported: true, at: meta.importedAt } : { imported: false };
}
