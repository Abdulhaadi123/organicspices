import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopClient } from "@/components/shop/ShopClient";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = { title: "Shop all spices", description: "Whole spices, ground spices, masala blends and gift sets. Filter by cooking style, price and heat." };

export default function ShopPage() {
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Shop" }]} />
      <h1 className="h-page mt-3">All spices</h1>
      <p className="lead mt-2">Whole spices, powders, blends and sets. Filter by what you cook, how much you want to spend or how hot you like it.</p>
      <div className="mt-8">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <ShopClient />
        </Suspense>
      </div>
    </div>
  );
}
