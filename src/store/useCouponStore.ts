"use client";

/** The coupon the shopper has applied to the bag. The browser keeps only the rules it was told; the server checks the code again when the order is placed. */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CouponRule } from "@/lib/commerce/coupons";

interface CouponState {
  coupon: CouponRule | null;
  apply: (coupon: CouponRule) => void;
  clear: () => void;
}

const isRule = (c: unknown): c is CouponRule => {
  const r = c as Partial<CouponRule> | null;
  return !!r && typeof r.code === "string" && typeof r.label === "string" && (r.type === "percent" || r.type === "fixed" || r.type === "free-shipping") && typeof r.value === "number" && typeof r.minSubtotal === "number" && typeof r.active === "boolean";
};

export const useCouponStore = create<CouponState>()(
  persist(
    (set) => ({
      coupon: null,
      apply: (coupon) => set({ coupon }),
      clear: () => set({ coupon: null }),
    }),
    {
      name: "os-coupon",
      version: 1,
      partialize: (s) => ({ coupon: s.coupon }),
      merge: (persisted, current) => {
        const c = (persisted as Partial<CouponState> | undefined)?.coupon;
        return { ...current, coupon: isRule(c) ? c : null };
      },
    },
  ),
);
