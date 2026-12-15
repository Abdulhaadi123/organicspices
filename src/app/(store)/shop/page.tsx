import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopClient } from "@/components/shop/ShopClient";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Shop all products", description: "Spices, dry fruits, daal, ghee and oils, rice and flour, tea and honey. Filter by shelf, cooking style and price." };

export default async function ShopPage() {
  await ensureShop();
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Shop" }]} />
      <h1 className="h-page mt-3">All products</h1>
      <p className="lead mt-2">Spices, dry fruits, daal, ghee, rice and more. Filter by shelf, by what you are cooking or by how much you want to spend.</p>
      <div className="mt-8">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <ShopClient />
        </Suspense>
      </div>
    </div>
  );
}
