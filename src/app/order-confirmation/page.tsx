import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmation } from "@/components/shop/Confirmation";

export const metadata: Metadata = { title: "Order confirmation" };

export default function Page() {
  return (
    <div className="page section">
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <Confirmation />
      </Suspense>
    </div>
  );
}
