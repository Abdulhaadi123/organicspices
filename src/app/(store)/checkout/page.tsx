import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/shop/CheckoutForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Checkout" };

export default async function Page() {
  await ensureShop();
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Checkout" }]} />
      <h1 className="h-page mt-3">Checkout</h1>
      <div className="mt-6">
        <Suspense fallback={<div className="min-h-[50vh]" />}>
          <CheckoutForm />
        </Suspense>
      </div>
    </div>
  );
}
