import "server-only";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import type { Category, Collection } from "@/data/catalog";
import type { ContentKey } from "@/data/content";
import type { Product } from "@/data/products";
import { applyShopData, BUILT_IN, type ShopData } from "@/data/registry";
import type { ShopSettings } from "@/data/settings";
import { CACHE_SECONDS } from "./cache";
import { db, rowsOf, valueOf } from "./db";
import { isBackendConfigured } from "./firebase/config";

/** Everything the shop shows (products, shelves, collections, settings, page text) is cached under this one tag. */
export const SHOP_TAG = "shop";

type Stored<T> = T & { order?: number };

const byOrder = <T extends { order?: number }>(a: T, b: T) => (a.order ?? 1e9) - (b.order ?? 1e9);
const strip = <T extends { order?: number }>(d: T): Omit<T, "order"> => {
  const { order: _order, ...rest } = d;
  void _order;
  return rest;
};

async function readShop(): Promise<ShopData> {
  const d = db();
  const [meta, products, categories, collections, settings, content] = await Promise.all([
    d.collection("meta").doc("import").get(),
    d.collection("products").get(),
    d.collection("categories").get(),
    d.collection("collections").get(),
    d.collection("settings").doc("store").get(),
    d.collection("content").get(),
  ]);
  const imported = meta.exists;
  const saved: Partial<Record<ContentKey, unknown>> = {};
  for (const doc of content.docs) saved[doc.id as ContentKey] = doc.data()?.value;
  return {
    imported,
    // orders and forms go to the database only once the catalogue is in it; before that the shop behaves as a preview
    live: imported,
    // until the owner imports the catalogue the shop shows the built-in one, so it is never empty
    products: imported ? (rowsOf<Stored<Product>>(products).sort(byOrder).map(strip) as Product[]) : BUILT_IN.products,
    categories: imported ? (rowsOf<Stored<Category>>(categories).sort(byOrder).map(strip) as Category[]) : BUILT_IN.categories,
    collections: imported ? (rowsOf<Stored<Collection>>(collections).sort(byOrder).map(strip) as Collection[]) : BUILT_IN.collections,
    settings: valueOf<Partial<ShopSettings>>(settings) ?? {},
    content: saved,
    at: Date.now(),
  };
}

// The database is read at most once every few minutes, and again at once whenever the admin saves something.
const cached = unstable_cache(readShop, ["shop-data-v1"], { tags: [SHOP_TAG], revalidate: CACHE_SECONDS });

/**
 * The shop's data: the database when there is one, the catalogue built into the code otherwise. If the database cannot be
 * read the built-in data is shown (and the problem is logged) rather than an error page, but is never saved as the shop.
 */
export async function getShopData(): Promise<ShopData> {
  if (!isBackendConfigured()) return BUILT_IN;
  try {
    return await cached();
  } catch (e) {
    console.error("[shop] could not read the shop's database; showing the built-in catalogue for now.", e instanceof Error ? e.message : e);
    return { ...BUILT_IN, at: Date.now() };
  }
}

let applied = -1;

/** Reads the shop's data and pours it into the registries the pages read. Cheap to call at the top of any server page. */
export async function ensureShop(): Promise<ShopData> {
  const data = await getShopData();
  if (data.at !== applied || data.at === 0) {
    applyShopData(data);
    applied = data.at;
  }
  return data;
}

/** After the admin changes anything the shop shows, so every page is rebuilt from the new data. */
export function revalidateShop(): void {
  revalidateTag(SHOP_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  applied = -1;
}
