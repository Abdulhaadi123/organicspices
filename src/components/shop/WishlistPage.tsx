"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { defaultVariant, pickProducts } from "@/data/products";
import { useHydrated } from "@/hooks/useHydrated";
import { useCartStore } from "@/store/useCartStore";
import { useShopperStore } from "@/store/useShopperStore";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductGrid } from "@/components/product/ProductCard";

export function WishlistPage() {
  const hydrated = useHydrated();
  const wishlist = useShopperStore((s) => s.wishlist);
  const add = useCartStore((s) => s.add);
  if (!hydrated) return <div className="min-h-[50vh]" />;
  const products = pickProducts(wishlist);

  if (!products.length)
    return (
      <EmptyState icon={<Heart className="h-6 w-6" />} title="Your wishlist is empty" text="Tap the heart on any product to keep it here for later.">
        <Link href="/shop" className="btn btn-primary">
          Shop all products
        </Link>
      </EmptyState>
    );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted">
          {products.length} saved {products.length === 1 ? "product" : "products"}
        </p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => products.forEach((p) => add(p.slug, defaultVariant(p).id, 1))}>
          Add all to bag
        </button>
      </div>
      <ProductGrid products={products} />
    </>
  );
}
