import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrder } from "@/components/shop/TrackOrder";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Track your order" };

export default async function Page() {
  await ensureShop();
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Track your order" }]} />
      <h1 className="h-page mt-3">Track your order</h1>
      <div className="mt-6">
        <Suspense fallback={<div className="min-h-[50vh]" />}>
          <TrackOrder />
        </Suspense>
      </div>
    </div>
  );
}
