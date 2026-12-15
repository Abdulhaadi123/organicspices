"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { api } from "@/lib/api";

/** The owner's sign-in. One email and one password, both set in Vercel. */
export function AdminSignIn() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const res = await api("POST", "/api/admin/session", { email: String(form.get("email") ?? ""), password: String(form.get("password") ?? "") });
    if (res.ok) {
      router.refresh();
      return;
    }
    setBusy(false);
    setError(res.error);
  }

  return (
    <div className="grid min-h-screen place-items-center bg-stone px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo tone="ink" />
        </div>
        <form onSubmit={submit} className="rounded-lg border border-line bg-paper p-6 shadow-paper" noValidate>
          <h1 className="font-display text-2xl font-extrabold">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">For the shop owner. Customers do not need to sign in to order.</p>
          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-email" className="label">
                Email
              </label>
              <input id="admin-email" name="email" type="email" autoComplete="username" required className="field w-full" autoFocus />
            </div>
            <div>
              <label htmlFor="admin-password" className="label">
                Password
              </label>
              <input id="admin-password" name="password" type="password" autoComplete="current-password" required className="field w-full" />
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-4 rounded-md bg-[#f9e3df] px-3 py-2 text-sm font-semibold text-chilli-deep">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className="btn btn-primary mt-5 w-full">
            {busy ? "Signing in" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
