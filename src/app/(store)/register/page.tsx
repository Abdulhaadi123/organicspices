import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/account/AuthForms";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Create an account" };

export default async function Page() {
  await ensureShop();
  return (
    <div className="page section">
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
