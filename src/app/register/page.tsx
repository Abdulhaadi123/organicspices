import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/account/AuthForms";

export const metadata: Metadata = { title: "Create an account" };

export default function Page() {
  return (
    <div className="page section">
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
