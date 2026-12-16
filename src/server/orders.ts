import "server-only";
import * as z from "zod";
import { applyCoupon } from "@/lib/commerce/coupons";
import { checkoutSchema } from "@/lib/commerce/order";
import {
  FIRST_ORDER_NUMBER,
  ORDER_PREFIX,
  formatOrderNumber,
  isCancellable,
  type OrderItem,
  type OrderStatus,
  type PaymentStatus,
  type ServerOrder,
} from "@/lib/commerce/orders";
import { MAX_QTY, deliveryFee, expressAvailable } from "@/lib/commerce/pricing";
import { couponProblem, normaliseCode, publicCoupon, type CouponDoc } from "./coupons";
import { db, rowsOf, valueOf } from "./db";
import { ApiError } from "./http";
import { getSavedSettings } from "./settings";
import { revalidateShop } from "./shop";
import type { ProductDoc } from "./product-admin";

/** An order as stored (`orders/{id}`): the order the customer sees, plus what the server needs to find and protect it. */
export interface OrderDoc extends ServerOrder {
  /** lower-case email, so a customer can find the order again with it */
  emailKey: string;
  numberValue: number;
  /** true once the stock has been put back (a cancelled order is only restocked once) */
  stockRestored: boolean;
  updatedAt: string;
}

const orders = () => db().collection("orders");

/* ---------------------------------------------------------------- validation */

export const placeOrderSchema = z.object({
  /** a fresh random value per checkout attempt: sending the same order twice (a double click, a retry) places it once */
  requestId: z.string().regex(/^[A-Za-z0-9-]{16,64}$/).optional(),
  lines: z
    .array(z.object({ slug: z.string().min(1).max(80), size: z.string().min(1).max(16), quantity: z.number().int().min(1).max(MAX_QTY) }))
    .min(1, "Your bag is empty.")
    .max(30, "That is a lot of different products for one order. Please split it in two."),
  couponCode: z.string().trim().max(40).nullish(),
  delivery: z.enum(["standard", "express"]),
  customer: checkoutSchema,
  /** the total the shopper saw; if prices moved in the meantime the order is not placed */
  expectedTotal: z.number().int().min(0).optional(),
});
export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export const trackSchema = z.object({ number: z.string().trim().min(3).max(24), contact: z.string().trim().min(3).max(160) });

export const adminOrderPatchSchema = z
  .object({
    status: z.enum(["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"]),
    paymentStatus: z.enum(["unpaid", "paid", "refunded"]),
    note: z.string().trim().min(1).max(300),
  })
  .partial()
  .refine((v) => v.status !== undefined || v.paymentStatus !== undefined, "Nothing to change.");
export type AdminOrderPatch = z.infer<typeof adminOrderPatchSchema>;

/* ------------------------------------------------------------------- helpers */

/** What the browser is allowed to see: the order, without the server's own bookkeeping. */
export function toOrder(doc: OrderDoc): ServerOrder {
  const { emailKey: _e, numberValue: _n, stockRestored: _s, updatedAt: _u, ...order } = doc;
  void _e; void _n; void _s; void _u;
  return order;
}

const digitsOf = (s: string) => s.replace(/\D/g, "");

/** Does what the person typed (their email or mobile number) belong to this order? */
export function contactMatches(doc: OrderDoc, contact: string): boolean {
  const c = contact.trim().toLowerCase();
  if (c && c === doc.emailKey) return true;
  const typed = digitsOf(c);
  const phone = digitsOf(doc.customer.phone);
  // a whole mobile number is needed (10 digits or more, with or without the 0 or 92 in front): the last few digits are not enough
  return typed.length >= 10 && phone.length >= 10 && (phone.endsWith(typed.slice(-10)) || typed.endsWith(phone.slice(-10)));
}

const notFound = () => new ApiError(404, "not-found", "We could not find that order.");

/* --------------------------------------------------------------- placing */

/**
 * Places an order. Everything that matters is decided here, never in the browser: prices come from the products in the
 * database, the coupon is checked against its stored rules, the delivery charge from the saved settings, and stock is
 * taken off the shelf in the same transaction that writes the order, so two people can never buy the last pack.
 */
export async function placeOrder(input: PlaceOrderInput): Promise<{ order: ServerOrder; fresh: boolean }> {
  const settings = await getSavedSettings();
  const firestore = db();
  const slugs = [...new Set(input.lines.map((l) => l.slug))];
  const productRefs = new Map(slugs.map((s) => [s, firestore.collection("products").doc(s)]));
  const couponCode = input.couponCode ? normaliseCode(input.couponCode) : null;
  const couponRef = couponCode && /^[A-Z0-9_-]{3,24}$/.test(couponCode) ? firestore.collection("coupons").doc(couponCode) : null;
  const counterRef = firestore.collection("counters").doc("orders");
  const orderRef = input.requestId ? orders().doc(`o${input.requestId.replace(/-/g, "")}`) : orders().doc();
  const c = input.customer;

  const placed = await firestore.runTransaction(async (tx) => {
    const [existingOrder, productSnaps, couponSnap, counterSnap, importedSnap] = await Promise.all([
      input.requestId ? tx.get(orderRef) : Promise.resolve(null),
      tx.getAll(...productRefs.values()),
      couponRef ? tx.get(couponRef) : Promise.resolve(null),
      tx.get(counterRef),
      tx.get(firestore.collection("meta").doc("import")),
    ]);
    // the same checkout sent twice: hand back the order that is already there
    if (existingOrder?.exists) return { doc: existingOrder.data() as unknown as OrderDoc, fresh: false };

    const docs = new Map<string, ProductDoc>();
    productSnaps.forEach((s, i) => s.exists && docs.set(slugs[i], s.data() as unknown as ProductDoc));
    if (!docs.size && !importedSnap.exists) throw new ApiError(503, "not-ready", "The shop is not open for orders yet. Please try again later.");

    const items: OrderItem[] = input.lines.map((l) => {
      const p = docs.get(l.slug);
      const v = p?.variants.find((x) => x.id === l.size);
      if (!p || p.published === false || !v) throw new ApiError(409, "unavailable", "A product in your bag is not available any more. Please review your bag.");
      return { slug: p.slug, name: p.name, variantId: v.id, variantLabel: v.label, unitPrice: v.price, quantity: l.quantity, image: p.images[0]?.src };
    });

    // stock: a product can be on several lines (one per size); add them up before comparing
    const want = new Map<string, number>();
    for (const i of items) want.set(`${i.slug}:${i.variantId}`, (want.get(`${i.slug}:${i.variantId}`) ?? 0) + i.quantity);
    for (const [key, qty] of want) {
      const [slug, size] = key.split(":");
      const p = docs.get(slug)!;
      const v = p.variants.find((x) => x.id === size)!;
      if (v.stock !== undefined && qty > v.stock) throw new ApiError(409, "out-of-stock", v.stock <= 0 ? `${p.name} (${v.label}) has just sold out. Please remove it from your bag.` : `${p.name} (${v.label}) only has ${v.stock} left. Please update your bag.`);
    }

    const subtotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);

    let couponDoc: CouponDoc | null = null;
    if (couponCode) {
      couponDoc = couponSnap?.exists ? (couponSnap.data() as unknown as CouponDoc) : null;
      const problem = !couponDoc ? "That code is not valid." : couponProblem(couponDoc);
      if (problem || !couponDoc) throw new ApiError(422, "coupon-invalid", problem ?? "That code is not valid.", { couponCode: problem ?? "That code is not valid." });
    }
    const deal = applyCoupon(couponDoc ? publicCoupon(couponDoc) : null, subtotal);
    if (deal.problem) throw new ApiError(422, "coupon-invalid", deal.problem, { couponCode: deal.problem });

    if (input.delivery === "express" && !expressAvailable(c.city, settings.expressCities)) {
      throw new ApiError(422, "express-unavailable", `Express delivery is not available in ${c.city}. Please choose standard delivery.`, { delivery: "Choose standard delivery." });
    }
    const fee = deliveryFee(subtotal - deal.discount, input.delivery, { standard: settings.standardFee, express: settings.expressFee, freeFrom: settings.freeFrom }, deal.freeShipping);
    const total = subtotal - deal.discount + fee;
    if (input.expectedTotal !== undefined && input.expectedTotal !== total) {
      throw new ApiError(409, "price-changed", "Some prices or delivery charges changed while you were shopping. Your bag now shows the new total. Please check it and place the order again.");
    }

    // writes (all reads are done above)
    const nowIso = new Date().toISOString();
    for (const [slug, p] of docs) {
      const variants = p.variants.map((v) => {
        const used = want.get(`${slug}:${v.id}`);
        return used && v.stock !== undefined ? { ...v, stock: v.stock - used } : v;
      });
      if (variants.some((v, i) => v.stock !== p.variants[i].stock)) tx.update(productRefs.get(slug)!, { variants, updatedAt: nowIso });
    }
    if (couponRef && couponDoc) tx.update(couponRef, { usageCount: (couponDoc.usageCount ?? 0) + 1 });

    const numberValue = ((valueOf<{ value: number }>(counterSnap)?.value) ?? FIRST_ORDER_NUMBER) + 1;
    tx.set(counterRef, { value: numberValue });

    const option = input.delivery === "express" ? { id: "express" as const, label: "Express delivery", eta: settings.expressEta } : { id: "standard" as const, label: "Standard delivery", eta: settings.standardEta };
    const doc: OrderDoc = {
      id: orderRef.id,
      number: formatOrderNumber(numberValue),
      numberValue,
      createdAt: nowIso,
      updatedAt: nowIso,
      status: "pending",
      paymentMethod: "cod",
      paymentStatus: "unpaid",
      emailKey: c.email.toLowerCase(),
      customer: { name: c.name, email: c.email, phone: c.phone },
      shipping: { address: c.address, city: c.city, province: c.province, postcode: c.postcode },
      items,
      subtotal,
      discount: deal.discount,
      ...(couponDoc ? { couponCode: couponDoc.code } : {}),
      deliveryFee: fee,
      total,
      delivery: option,
      ...(c.notes ? { notes: c.notes } : {}),
      timeline: [{ status: "pending", at: nowIso }],
      stockRestored: false,
    };
    tx.create(orderRef, doc as unknown as Record<string, unknown>);
    return { doc, fresh: true };
  });

  if (placed.fresh) revalidateShop(); // stock changed, so the shop's product pages must too
  // `fresh` is false when this was the same checkout sent twice and the earlier order is handed back
  return { order: toOrder(placed.doc), fresh: placed.fresh };
}

/** Looks an order up by its number plus the email or mobile number used at checkout. Both mismatches look the same. */
export async function trackOrder(number: string, contact: string): Promise<ServerOrder | null> {
  const n = number.trim().toUpperCase().replace(/^#/, "");
  const full = n.startsWith(ORDER_PREFIX) ? n : `${ORDER_PREFIX}${n}`;
  const snap = await orders().where("number", "==", full).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0].data() as unknown as OrderDoc;
  return contactMatches(doc, contact) ? toOrder(doc) : null;
}

/* ------------------------------------------------------------ cancelling */

export type Canceller = { kind: "guest"; contact: string } | { kind: "admin" };

/**
 * Cancels an order and puts its stock (and its coupon use) back. Customers can cancel until it is packed; the shop owner
 * until it is delivered (goods that reached the customer are not put back on the shelf by a cancel). Cancelling twice does
 * nothing the second time, so the stock is never put back twice.
 */
export async function cancelOrder(id: string, by: Canceller, reason?: string): Promise<{ order: ServerOrder; changed: boolean }> {
  const firestore = db();
  const orderRef = orders().doc(id);
  const result = await firestore.runTransaction(async (tx) => {
    const snap = await tx.get(orderRef);
    const doc = valueOf<OrderDoc>(snap);
    if (!doc) throw notFound();
    if (by.kind === "guest" && !contactMatches(doc, by.contact)) throw notFound();
    if (doc.status === "cancelled") return { doc, changed: false };
    if (doc.status === "delivered") throw new ApiError(409, "delivered", "This order has already been delivered, so it cannot be cancelled. Add the goods back under Stock if the customer returned them.");
    if (by.kind !== "admin" && !isCancellable(doc)) throw new ApiError(409, "not-cancellable", "This order has already been packed, so it can no longer be cancelled online. Please contact us if you need help.");

    // read everything first
    const slugs = [...new Set(doc.items.map((i) => i.slug))];
    const productRefs = slugs.map((s) => firestore.collection("products").doc(s));
    const couponRef = doc.couponCode ? firestore.collection("coupons").doc(doc.couponCode) : null;
    const [productSnaps, couponSnap] = await Promise.all([productRefs.length ? tx.getAll(...productRefs) : Promise.resolve([]), couponRef ? tx.get(couponRef) : Promise.resolve(null)]);

    const nowIso = new Date().toISOString();
    if (!doc.stockRestored) {
      productSnaps.forEach((ps, i) => {
        const product = valueOf<ProductDoc>(ps);
        if (!product) return; // the product was deleted since: nothing to put back
        const variants = product.variants.map((v) => {
          const back = doc.items.filter((it) => it.slug === slugs[i] && it.variantId === v.id).reduce((n, it) => n + it.quantity, 0);
          return back && v.stock !== undefined ? { ...v, stock: v.stock + back } : v;
        });
        tx.update(productRefs[i], { variants, updatedAt: nowIso });
      });
      const coupon = couponSnap ? valueOf<CouponDoc>(couponSnap) : null;
      if (couponRef && coupon && (coupon.usageCount ?? 0) > 0) tx.update(couponRef, { usageCount: coupon.usageCount - 1 });
    }

    const note = reason ?? (by.kind === "admin" ? "Cancelled by the shop" : "Cancelled at the customer's request");
    const next: OrderDoc = { ...doc, status: "cancelled", stockRestored: true, updatedAt: nowIso, timeline: [...doc.timeline, { status: "cancelled", at: nowIso, note }] };
    tx.update(orderRef, { status: next.status, stockRestored: true, updatedAt: nowIso, timeline: next.timeline });
    return { doc: next, changed: true };
  });
  if (result.changed) revalidateShop();
  return { order: toOrder(result.doc), changed: result.changed };
}

/* ----------------------------------------------------------------- admin */

/** The newest orders (up to 500), for the admin's screens, which filter and page them in the browser. */
export async function adminListOrders(limit = 500): Promise<ServerOrder[]> {
  const snap = await orders().orderBy("createdAt", "desc").limit(limit).get();
  return rowsOf<OrderDoc>(snap).map(toOrder);
}

export async function adminGetOrder(id: string): Promise<ServerOrder> {
  const doc = valueOf<OrderDoc>(await orders().doc(id).get());
  if (!doc) throw notFound();
  return toOrder(doc);
}

/** Move an order along, or change its payment status. Cancelling goes through `cancelOrder` so the stock comes back. */
export async function adminUpdateOrder(id: string, patch: AdminOrderPatch): Promise<ServerOrder> {
  if (patch.status === "cancelled") {
    const cancelled = await cancelOrder(id, { kind: "admin" }, patch.note);
    return patch.paymentStatus ? adminUpdateOrder(id, { paymentStatus: patch.paymentStatus }) : cancelled.order;
  }
  const ref = orders().doc(id);
  const doc = await db().runTransaction(async (tx) => {
    const current = valueOf<OrderDoc>(await tx.get(ref));
    if (!current) throw notFound();
    const nowIso = new Date().toISOString();
    let status: OrderStatus = current.status;
    let paymentStatus: PaymentStatus = patch.paymentStatus ?? current.paymentStatus;
    let timeline = current.timeline;
    if (patch.status && patch.status !== current.status) {
      if (current.status === "cancelled") throw new ApiError(409, "cancelled", "A cancelled order cannot be reopened. Ask the customer to place a new order.");
      status = patch.status;
      timeline = [...timeline, { status, at: nowIso, ...(patch.note ? { note: patch.note } : {}) }];
      // cash on delivery is paid when the parcel is handed over
      if (status === "delivered" && paymentStatus === "unpaid" && !patch.paymentStatus) paymentStatus = "paid";
    }
    const next: OrderDoc = { ...current, status, paymentStatus, timeline, updatedAt: nowIso };
    tx.update(ref, { status, paymentStatus, timeline, updatedAt: nowIso });
    return next;
  });
  return toOrder(doc);
}
