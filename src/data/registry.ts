/**
 * The shop's live data. `ShopData` is everything the owner can change: the catalogue, shelves, collections, settings
 * and page text. `applyShopData` pours it into the shop's registries (PRODUCTS, CATEGORIES, COLLECTIONS, BRAND, CONTENT),
 * which are the same arrays and objects every page already reads. It can be called any number of times with the same data.
 *
 * To keep every page light, the browser is not sent the whole catalogue. `toWire` sends only what differs from the
 * catalogue built into the code, and `fromWire` puts the two back together.
 */
import { applySettings } from "./brand";
import { applyContent, type ContentKey } from "./content";
import { DEFAULT_CATEGORIES, DEFAULT_COLLECTIONS, replaceCategories, replaceCollections, type Category, type Collection } from "./catalog";
import { DEFAULT_PRODUCTS, replaceProducts, type Product } from "./products";
import type { ShopSettings } from "./settings";

export interface ShopData {
  /** false until the owner has imported the catalogue into the admin: the built-in catalogue is shown until then */
  imported: boolean;
  /** true when a database is behind the shop */
  live: boolean;
  products: Product[];
  categories: Category[];
  collections: Collection[];
  settings: Partial<ShopSettings>;
  /** saved pages, by key */
  content: Partial<Record<ContentKey, unknown>>;
  /** when the data was read, so a page can tell newer from older */
  at: number;
}

export const BUILT_IN: ShopData = {
  imported: false,
  live: false,
  products: DEFAULT_PRODUCTS,
  categories: DEFAULT_CATEGORIES,
  collections: DEFAULT_COLLECTIONS,
  settings: {},
  content: {},
  at: 0,
};

export function applyShopData(data: ShopData): void {
  applySettings(data.settings, data.live);
  replaceProducts(data.products);
  replaceCategories(data.categories);
  replaceCollections(data.collections);
  applyContent(data.content);
}

/** JSON with the keys in order, so two copies of the same product compare equal whichever way their keys came back. */
export function stable(value: unknown): string {
  return JSON.stringify(value, (_k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
}

const builtInById = new Map(DEFAULT_PRODUCTS.map((p) => [p.slug, stable(p)]));

/** What the browser needs: the order of the products, and the full record only of those that differ from the built-in ones. */
export interface ShopWire {
  imported: boolean;
  live: boolean;
  order: string[];
  changed: Product[];
  categories: Category[];
  collections: Collection[];
  settings: Partial<ShopSettings>;
  content: Partial<Record<ContentKey, unknown>>;
}

export function toWire(data: ShopData): ShopWire {
  const published = data.products.filter((p) => p.published !== false);
  return {
    imported: data.imported,
    live: data.live,
    order: published.map((p) => p.slug),
    changed: published.filter((p) => builtInById.get(p.slug) !== stable(p)),
    categories: data.categories.filter((c) => !c.hidden),
    collections: data.collections.filter((c) => !c.hidden),
    settings: data.settings,
    content: data.content,
  };
}

export function fromWire(wire: ShopWire): ShopData {
  const base = new Map(DEFAULT_PRODUCTS.map((p) => [p.slug, p]));
  const changed = new Map(wire.changed.map((p) => [p.slug, p]));
  return {
    imported: wire.imported,
    live: wire.live,
    products: wire.order.map((slug) => changed.get(slug) ?? base.get(slug)).filter((p): p is Product => !!p),
    categories: wire.categories,
    collections: wire.collections,
    settings: wire.settings,
    content: wire.content,
    at: 0,
  };
}
