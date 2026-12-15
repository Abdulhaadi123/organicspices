import type { Metadata } from "next";
import { Suspense } from "react";
import { WishlistPage } from "@/components/shop/WishlistPage";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Wishlist" };

export default async function Page() {
  await ensureShop();
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Wishlist" }]} />
      <h1 className="h-page mt-3">Your wishlist</h1>
      <div className="mt-6">
        <Suspense fallback={<div className="min-h-[50vh]" />}>
          <WishlistPage />
        </Suspense>
      </div>
    </div>
  );
}
