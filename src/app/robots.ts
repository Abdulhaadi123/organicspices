import type { MetadataRoute } from "next";
import { BRAND } from "@/data/brand";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // while the shop is a preview nothing should be indexed; afterwards only the public pages
  if (BRAND.preview) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/cart", "/checkout", "/account", "/order-confirmation", "/track-order", "/wishlist", "/compare", "/search"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
