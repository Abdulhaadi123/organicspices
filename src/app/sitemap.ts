import type { MetadataRoute } from "next";
import { CATEGORIES, COLLECTIONS } from "@/data/catalog";
import { PRODUCTS } from "@/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  const paths = ["", "/shop", "/collections", "/about", "/contact", "/faq", ...CATEGORIES.map((c) => `/category/${c.id}`), ...COLLECTIONS.map((c) => `/collections/${c.slug}`), ...PRODUCTS.map((p) => `/product/${p.slug}`)];
  return paths.map((p) => ({ url: `${base}${p}` }));
}
