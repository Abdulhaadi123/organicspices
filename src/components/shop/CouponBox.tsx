"use client";

import { useState } from "react";
import { BRAND } from "@/data/brand";
import { api } from "@/lib/api";
import type { CouponRule } from "@/lib/commerce/coupons";
import type { Totals } from "@/lib/commerce/pricing";
import { useCouponStore } from "@/store/useCouponStore";

/** A box for a coupon code. It only appears when the shop is connected to its database, where codes live. */
export function CouponBox({ totals, coupon }: { totals: Totals; coupon: CouponRule | null }) {
  const apply = useCouponStore((s) => s.apply);
  const clear = useCouponStore((s) => s.clear);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!BRAND.live) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return setError("Enter a code first.");
    setBusy(true);
    setError("");
    const res = await api<{ coupon: CouponRule }>("POST", "/api/coupons/check", { code: code.trim(), subtotal: totals.subtotal });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    apply(res.data.coupon);
    setCode("");
  }

  if (coupon) {
    return (
      <div className="rounded-lg bg-mist p-3 text-sm" role="status">
        <p className="font-semibold">
          {coupon.code} applied
          <button type="button" onClick={clear} className="link ml-3 font-semibold">
            Remove
          </button>
        </p>
        <p className="mt-0.5 text-muted">{totals.couponProblem ?? coupon.label}</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="coupon-code" className="label">
        Coupon code
      </label>
      <div className="flex gap-2">
        <input id="coupon-code" className="field flex-1 uppercase" value={code} autoCapitalize="characters" autoComplete="off" maxLength={40} onChange={(e) => setCode(e.target.value)} aria-invalid={!!error} aria-describedby={error ? "coupon-error" : undefined} />
        <button type="submit" className="btn btn-secondary" disabled={busy}>
          {busy ? "Checking" : "Apply"}
        </button>
      </div>
      {error && (
        <p id="coupon-error" role="alert" className="error">
          {error}
        </p>
      )}
    </form>
  );
}
