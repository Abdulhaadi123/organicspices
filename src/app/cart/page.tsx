import type { Metadata } from "next";
import { Suspense } from "react";
import { CartPage } from "@/components/shop/CartPage";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = { title: "Your bag" };

export default function Page() {
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Your bag" }]} />
      <h1 className="h-page mt-3">Your bag</h1>
      <div className="mt-6">
        <Suspense fallback={<div className="min-h-[50vh]" />}>
          <CartPage />
        </Suspense>
      </div>
    </div>
  );
}
