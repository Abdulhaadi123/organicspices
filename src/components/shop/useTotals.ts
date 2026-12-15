"use client";

import { BRAND } from "@/data/brand";
import { useHydrated } from "@/hooks/useHydrated";
import { priceCart, type DeliveryMethod } from "@/lib/commerce/pricing";
import { useCartStore } from "@/store/useCartStore";
import { useCouponStore } from "@/store/useCouponStore";

/** The bag priced with the applied coupon (coupons exist only once the shop is connected to its database). */
export function useBagTotals(method: DeliveryMethod = "standard") {
  const hydrated = useHydrated();
  const lines = useCartStore((s) => s.lines);
  const coupon = useCouponStore((s) => s.coupon);
  const active = BRAND.live && hydrated ? coupon : null;
  return { totals: priceCart(hydrated ? lines : [], method, active), coupon: active };
}
