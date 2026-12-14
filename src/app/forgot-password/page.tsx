import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotForm } from "@/components/account/AuthForms";

export const metadata: Metadata = { title: "Reset your password" };

export default function Page() {
  return (
    <div className="page section">
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <ForgotForm />
      </Suspense>
    </div>
  );
}
