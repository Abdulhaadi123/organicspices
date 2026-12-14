/** Filtering, sorting and searching the catalogue. The shop keeps its state in the address bar. */
import { COLLECTIONS } from "@/data/catalog";
import { PRODUCTS, fromPrice, onSale, type CategoryId, type Product } from "@/data/products";

export type SortId = "featured" | "price-asc" | "price-desc" | "name";

export const SORTS: { id: SortId; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name: A to Z" },
];

export const PRICE_BANDS = [
  { id: "under-250", label: "Under Rs 250", test: (n: number) => n < 250 },
  { id: "250-1000", label: "Rs 250 to Rs 1,000", test: (n: number) => n >= 250 && n <= 1000 },
  { id: "over-1000", label: "Over Rs 1,000", test: (n: number) => n > 1000 },
];

export const HEAT_FILTERS = [
  { id: "0", label: "No heat" },
  { id: "1", label: "Mild" },
  { id: "2", label: "Medium" },
  { id: "3", label: "Hot" },
];

export interface Filters {
  q: string;
  category: string[];
  use: string[];
  price: string[];
  heat: string[];
  offers: boolean;
  sort: SortId;
}

export const EMPTY_FILTERS: Filters = { q: "", category: [], use: [], price: [], heat: [], offers: false, sort: "featured" };

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

export function readFilters(params: URLSearchParams): Filters {
  const sort = params.get("sort") as SortId | null;
  return {
    q: params.get("q")?.slice(0, 80) ?? "",
    category: list(params.get("category")),
    use: list(params.get("use")),
    price: list(params.get("price")),
    heat: list(params.get("heat")),
    offers: params.get("offers") === "1",
    sort: SORTS.some((s) => s.id === sort) ? (sort as SortId) : "featured",
  };
}

export function writeFilters(f: Filters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  for (const key of ["category", "use", "price", "heat"] as const) if (f[key].length) p.set(key, f[key].join(","));
  if (f.offers) p.set("offers", "1");
  if (f.sort !== "featured") p.set("sort", f.sort);
  const s = p.toString().replaceAll("%2C", ",");
  return s ? `?${s}` : "";
}

const words = (p: Product) => [p.name, p.local, p.summary, p.category, p.ingredients, ...p.usage].join(" ").toLowerCase();

export function searchProducts(q: string, pool: Product[] = PRODUCTS): Product[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return pool;
  const score = (p: Product) => {
    const all = words(p);
    if (!terms.every((t) => all.includes(t))) return 0;
    const head = `${p.name} ${p.local ?? ""}`.toLowerCase();
    return 1 + terms.filter((t) => head.includes(t)).length * 2 + (head.startsWith(terms[0]) ? 2 : 0);
  };
  return pool
    .map((p) => ({ p, s: score(p) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p);
}

type Group = "category" | "use" | "price" | "heat" | "offers";

const tests: Record<Group, (p: Product, f: Filters) => boolean> = {
  category: (p, f) => !f.category.length || f.category.includes(p.category as CategoryId),
  use: (p, f) => !f.use.length || COLLECTIONS.some((c) => f.use.includes(c.slug) && c.products.includes(p.slug)),
  price: (p, f) => !f.price.length || PRICE_BANDS.some((b) => f.price.includes(b.id) && b.test(fromPrice(p))),
  heat: (p, f) => !f.heat.length || (p.heat !== undefined && f.heat.includes(String(p.heat))),
  offers: (p, f) => !f.offers || onSale(p),
};

/** Products matching every filter, optionally ignoring one group (used to count that group's options). */
export function applyFilters(f: Filters, pool: Product[] = PRODUCTS, ignore?: Group): Product[] {
  const found = searchProducts(f.q, pool).filter((p) => (Object.keys(tests) as Group[]).every((g) => g === ignore || tests[g](p, f)));
  return sortProducts(found, f.sort);
}

export function sortProducts(products: Product[], sort: SortId): Product[] {
  if (sort === "featured") return products;
  return [...products].sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "price-asc" ? fromPrice(a) - fromPrice(b) : fromPrice(b) - fromPrice(a)));
}
