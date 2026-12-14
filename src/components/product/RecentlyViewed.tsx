"use client";

import { useEffect } from "react";
import { pickProducts } from "@/data/products";
import { useHydrated } from "@/hooks/useHydrated";
import { useShopperStore } from "@/store/useShopperStore";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductRail } from "./ProductRail";

/** Records a product page visit. Renders nothing. */
export function TrackView({ slug }: { slug: string }) {
  const viewed = useShopperStore((s) => s.viewed);
  useEffect(() => viewed(slug), [slug, viewed]);
  return null;
}

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const hydrated = useHydrated();
  const recent = useShopperStore((s) => s.recent);
  const products = hydrated ? pickProducts(recent.filter((s) => s !== exclude)) : [];
  if (products.length < 2) return null;
  return (
    <section className="section-sm" aria-labelledby="recent-title">
      <div className="page">
        <SectionHeading id="recent-title" title="Recently viewed" />
        <ProductRail products={products} label="recently viewed products" />
      </div>
    </section>
  );
}
