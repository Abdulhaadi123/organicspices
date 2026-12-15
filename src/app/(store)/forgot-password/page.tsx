import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotForm } from "@/components/account/AuthForms";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Reset your password" };

export default async function Page() {
  await ensureShop();
  return (
    <div className="page section">
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <ForgotForm />
      </Suspense>
    </div>
  );
}
