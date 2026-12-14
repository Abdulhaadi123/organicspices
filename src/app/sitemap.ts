import type { MetadataRoute } from "next";
import { CATEGORIES, COLLECTIONS } from "@/data/catalog";
import { JOURNAL } from "@/data/journal";
import { PRODUCTS } from "@/data/products";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/shop", "/collections", "/about", "/contact", "/faq", "/journal", "/guide", "/wholesale", "/shipping", "/returns", ...CATEGORIES.map((c) => `/category/${c.id}`), ...COLLECTIONS.map((c) => `/collections/${c.slug}`), ...JOURNAL.map((e) => `/journal/${e.slug}`), ...PRODUCTS.map((p) => `/product/${p.slug}`)];
  return paths.map((p) => ({ url: `${SITE_URL}${p}` }));
}
