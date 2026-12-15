"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { pickProducts } from "@/data/products";
import { useHydrated } from "@/hooks/useHydrated";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductRail } from "@/components/product/ProductRail";
import { CartLines, FreeDeliveryMeter, TotalRows } from "./CartLines";
import { CouponBox } from "./CouponBox";
import { useBagTotals } from "./useTotals";

export function CartPage() {
  const hydrated = useHydrated();
  const { totals, coupon } = useBagTotals();
  if (!hydrated) return <div className="min-h-[50vh]" />;
  const inBag = new Set(totals.items.flatMap((i) => [i.slug, ...(i.product.contents ?? [])]));
  const suggested = pickProducts([...new Set(totals.items.flatMap((i) => i.product.pairsWith))].filter((s) => !inBag.has(s))).slice(0, 8);

  if (!totals.items.length)
    return (
      <EmptyState icon={<ShoppingBag className="h-6 w-6" />} title="Your bag is empty" text="Add a few spices and they will be waiting for you here.">
        <Link href="/shop" className="btn btn-primary">
          Shop all products
        </Link>
        <Link href="/category/gifts" className="btn btn-secondary">
          See gift sets
        </Link>
      </EmptyState>
    );

  return (
    <>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem] lg:gap-12">
        <CartLines totals={totals} />
        <aside className="panel p-5 lg:sticky lg:top-24" aria-label="Order summary">
          <h2 className="h-sub mb-4">Order summary</h2>
          <div className="mb-4">
            <FreeDeliveryMeter totals={totals} />
          </div>
          <div className="mb-4">
            <CouponBox totals={totals} coupon={coupon} />
          </div>
          <TotalRows totals={totals} couponCode={coupon?.code} />
          <Link href="/checkout" className="btn btn-primary mt-5 w-full">
            Proceed to checkout
          </Link>
          <Link href="/shop" className="link mt-2 block py-2 text-center text-sm">
            Continue shopping
          </Link>
        </aside>
      </div>
      {suggested.length > 0 && (
        <section className="section-sm" aria-labelledby="suggested-title">
          <SectionHeading id="suggested-title" title="Often cooked together" />
          <ProductRail products={suggested} label="suggested products" />
        </section>
      )}
    </>
  );
}
