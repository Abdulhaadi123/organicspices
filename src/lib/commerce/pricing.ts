/** One place that turns what is in the bag into money. The browser stores only the product, size and quantity. */
import { BRAND } from "@/data/brand";
import { getProduct, getVariant, type Product, type Variant } from "@/data/products";
import { applyCoupon, type CouponRule } from "./coupons";

export const MAX_QTY = 20;

export interface CartLine {
  slug: string;
  size: string;
  quantity: number;
}

export const lineKey = (l: Pick<CartLine, "slug" | "size">) => `${l.slug}:${l.size}`;

/** Looks like a line the bag could hold. Whether the product still exists is checked when the bag is priced. */
export const isCartShape = (l: unknown): l is CartLine => {
  const c = l as Partial<CartLine> | null;
  return !!c && typeof c.slug === "string" && typeof c.size === "string" && Number.isInteger(c.quantity) && c.quantity! > 0 && c.quantity! <= MAX_QTY;
};

export const isValidLine = (l: unknown): l is CartLine => {
  const c = l as Partial<CartLine> | null;
  if (!c || typeof c.slug !== "string" || typeof c.size !== "string") return false;
  const product = getProduct(c.slug);
  return !!product && !!getVariant(product, c.size) && Number.isInteger(c.quantity) && c.quantity! > 0 && c.quantity! <= MAX_QTY;
};

export interface PricedLine extends CartLine {
  key: string;
  product: Product;
  variant: Variant;
  total: number;
}

export type DeliveryMethod = "standard" | "express";

export interface DeliveryTerms {
  standard: number;
  express: number;
  freeFrom: number;
}

/** The delivery charge for an order. Standard is free above a set value (when that is switched on); a coupon can waive it. */
export function deliveryFee(subtotal: number, method: DeliveryMethod, terms: DeliveryTerms, waived = false): number {
  if (subtotal === 0 || waived) return 0;
  if (method === "express") return terms.express;
  return terms.freeFrom > 0 && subtotal >= terms.freeFrom ? 0 : terms.standard;
}

/** Express is offered everywhere unless the shop lists the cities it covers. */
export function expressAvailable(city: string, cities: string[]): boolean {
  if (!cities.length) return true;
  const c = city.trim().toLowerCase();
  return cities.some((x) => x.toLowerCase() === c);
}

export interface Totals {
  items: PricedLine[];
  count: number;
  subtotal: number;
  savings: number;
  /** rupees off from a coupon */
  discount: number;
  /** why the coupon in the bag does not apply, if it does not */
  couponProblem?: string;
  delivery: number;
  total: number;
  /** how much more is needed for free standard delivery */
  toFreeDelivery: number;
}

export function priceCart(lines: CartLine[], method: DeliveryMethod = "standard", coupon?: CouponRule | null): Totals {
  const items = lines.filter(isValidLine).map((l): PricedLine => {
    const product = getProduct(l.slug)!;
    const variant = getVariant(product, l.size)!;
    return { ...l, key: lineKey(l), product, variant, total: variant.price * l.quantity };
  });
  const subtotal = items.reduce((n, i) => n + i.total, 0);
  const savings = items.reduce((n, i) => n + Math.max(0, (i.variant.compareAt ?? i.variant.price) - i.variant.price) * i.quantity, 0);
  const deal = applyCoupon(coupon, subtotal);
  const delivery = deliveryFee(subtotal - deal.discount, method, BRAND.delivery, deal.freeShipping);
  return {
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal,
    savings,
    discount: deal.discount,
    couponProblem: deal.problem,
    delivery,
    total: subtotal - deal.discount + delivery,
    toFreeDelivery: BRAND.delivery.freeFrom > 0 ? Math.max(0, BRAND.delivery.freeFrom - subtotal) : 0,
  };
}
