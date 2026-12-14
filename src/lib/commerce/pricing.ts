/** One place that turns what is in the bag into money. The browser stores only the product, size and quantity. */
import { BRAND } from "@/data/brand";
import { getProduct, getVariant, type Product, type Variant } from "@/data/products";

export const MAX_QTY = 20;

export interface CartLine {
  slug: string;
  size: string;
  quantity: number;
}

export const lineKey = (l: Pick<CartLine, "slug" | "size">) => `${l.slug}:${l.size}`;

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

export interface Totals {
  items: PricedLine[];
  count: number;
  subtotal: number;
  savings: number;
  delivery: number;
  total: number;
  /** how much more is needed for free standard delivery */
  toFreeDelivery: number;
}

export function priceCart(lines: CartLine[], method: DeliveryMethod = "standard"): Totals {
  const items = lines.filter(isValidLine).map((l): PricedLine => {
    const product = getProduct(l.slug)!;
    const variant = getVariant(product, l.size)!;
    return { ...l, key: lineKey(l), product, variant, total: variant.price * l.quantity };
  });
  const subtotal = items.reduce((n, i) => n + i.total, 0);
  const savings = items.reduce((n, i) => n + Math.max(0, (i.variant.compareAt ?? i.variant.price) - i.variant.price) * i.quantity, 0);
  const free = subtotal >= BRAND.delivery.freeFrom;
  const delivery = subtotal === 0 ? 0 : method === "express" ? BRAND.delivery.express : free ? 0 : BRAND.delivery.standard;
  return {
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal,
    savings,
    delivery,
    total: subtotal + delivery,
    toFreeDelivery: Math.max(0, BRAND.delivery.freeFrom - subtotal),
  };
}
