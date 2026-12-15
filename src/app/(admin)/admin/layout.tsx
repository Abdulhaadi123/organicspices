import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminSetup } from "@/components/admin/AdminSetup";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminSignIn } from "@/components/admin/AdminSignIn";
import { currentAdmin } from "@/server/admin-session";
import { adminLogin, backendMode } from "@/server/firebase/config";
import { isStorageConfigured } from "@/server/storage";

// The sign-in check below must run on every request, never be baked into a prerendered page.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

/** Only the signed-in owner gets in. Until the database and the sign-in are set up, this explains how to do that. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const database = backendMode();
  const hasLogin = !!adminLogin();
  if (database === "off" || !hasLogin) return <AdminSetup database={database} hasLogin={hasLogin} photos={isStorageConfigured()} />;
  const admin = await currentAdmin();
  if (!admin) return <AdminSignIn />;
  return (
    <AdminShell email={admin.email} database={database}>
      {children}
    </AdminShell>
  );
}
