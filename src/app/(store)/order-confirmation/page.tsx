import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmation } from "@/components/shop/Confirmation";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Order confirmation" };

export default async function Page() {
  await ensureShop();
  return (
    <div className="page section">
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <Confirmation />
      </Suspense>
    </div>
  );
}
