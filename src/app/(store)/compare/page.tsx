import type { Metadata } from "next";
import { Suspense } from "react";
import { ComparePage } from "@/components/shop/ComparePage";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Compare" };

export default async function Page() {
  await ensureShop();
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Compare" }]} />
      <h1 className="h-page mt-3">Compare products</h1>
      <div className="mt-6">
        <Suspense fallback={<div className="min-h-[50vh]" />}>
          <ComparePage />
        </Suspense>
      </div>
    </div>
  );
}
