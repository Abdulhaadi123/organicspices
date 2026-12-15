/** Coupon rules, in one place so the cart and the server work out the same discount. */

export type CouponType = "percent" | "fixed" | "free-shipping";

export interface CouponRule {
  code: string;
  label: string;
  type: CouponType;
  /** percent (1 to 100) or rupees off; unused for free shipping */
  value: number;
  minSubtotal: number;
  /** the most a percentage coupon can take off */
  maxDiscount?: number;
  active: boolean;
}

export interface CouponResult {
  /** rupees off the goods */
  discount: number;
  /** the delivery charge is waived */
  freeShipping: boolean;
  /** why the coupon does not apply to this bag, if it does not */
  problem?: string;
}

export function applyCoupon(rule: CouponRule | null | undefined, subtotal: number): CouponResult {
  if (!rule) return { discount: 0, freeShipping: false };
  if (!rule.active) return { discount: 0, freeShipping: false, problem: "That code has ended." };
  if (subtotal < rule.minSubtotal) return { discount: 0, freeShipping: false, problem: `That code needs an order of Rs. ${rule.minSubtotal.toLocaleString("en-PK")} or more.` };
  if (rule.type === "free-shipping") return { discount: 0, freeShipping: true };
  const raw = rule.type === "percent" ? Math.round((subtotal * rule.value) / 100) : rule.value;
  const capped = rule.maxDiscount ? Math.min(raw, rule.maxDiscount) : raw;
  return { discount: Math.max(0, Math.min(capped, subtotal)), freeShipping: false };
}
