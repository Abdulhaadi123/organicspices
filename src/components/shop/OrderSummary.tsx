"use client";

/** A placed order: where it is, what is in it and where it is going. */
import { Check } from "lucide-react";
import { ORDER_STEPS, type Order } from "@/lib/commerce/order";
import type { OrderStatus } from "@/lib/commerce/orders";
import { priceCart } from "@/lib/commerce/pricing";
import { formatPKR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { TotalRows } from "./CartLines";

/** Which of the four steps an order is on. A confirmed order is still at the first step: it has been placed and accepted. */
export const stepOf = (status: OrderStatus): number => (status === "packed" ? 1 : status === "shipped" ? 2 : status === "delivered" ? 3 : 0);

export function OrderTimeline({ step = 0 }: { step?: number }) {
  return (
    <ol className="grid grid-cols-4 text-center text-xs font-semibold sm:text-sm" aria-label="Order progress">
      {ORDER_STEPS.map((label, i) => (
        <li key={label} className="relative" aria-current={i === step ? "step" : undefined}>
          {i > 0 && <span className={cn("absolute right-1/2 top-3.5 h-0.5 w-full", i <= step ? "bg-ink" : "bg-line")} aria-hidden="true" />}
          <span className={cn("relative mx-auto grid h-7 w-7 place-items-center rounded-full border-2 bg-white", i <= step ? "border-ink bg-ink text-white" : "border-line")}>{i <= step && <Check className="h-4 w-4" aria-hidden="true" />}</span>
          <span className={cn("mt-2 block", i > step && "text-muted")}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

export function OrderDetails({ order }: { order: Order }) {
  if (order.server) return <ServerOrderDetails order={order} />;
  const totals = priceCart(order.lines, order.method);
  const c = order.customer;
  return (
    <div className="grid gap-4 text-left md:grid-cols-[1.3fr_1fr]">
      <div className="panel p-5">
        <h3 className="h-sub mb-3">Items</h3>
        <ul className="mb-4 divide-y divide-line">
          {totals.items.map((i) => (
            <li key={i.key} className="flex justify-between gap-4 py-2.5">
              <span>
                <span className="font-semibold">{i.product.name}</span>
                <span className="block text-sm text-muted">
                  {i.variant.label} × {i.quantity}
                </span>
              </span>
              <span className="tnum font-semibold">{formatPKR(i.total)}</span>
            </li>
          ))}
        </ul>
        <TotalRows totals={totals} />
      </div>
      <div className="panel p-5">
        <h3 className="h-sub mb-3">Delivery to</h3>
        <address className="not-italic text-muted">
          <span className="block font-semibold text-ink">{c.name}</span>
          {c.address}
          <br />
          {c.city}, {c.province} {c.postcode}
          <br />
          {c.phone}
        </address>
        <h3 className="h-sub mb-1 mt-5">Method</h3>
        <p className="text-muted">{order.method === "express" ? "Express delivery" : "Standard delivery"}, cash on delivery</p>
      </div>
    </div>
  );
}

/** An order saved by the shop's server: what it shows is what was charged, whatever the prices are today. */
function ServerOrderDetails({ order }: { order: Order }) {
  const o = order.server!;
  return (
    <div className="grid gap-4 text-left md:grid-cols-[1.3fr_1fr]">
      <div className="panel p-5">
        <h3 className="h-sub mb-3">Items</h3>
        <ul className="mb-4 divide-y divide-line">
          {o.items.map((i) => (
            <li key={`${i.slug}-${i.variantId}`} className="flex justify-between gap-4 py-2.5">
              <span>
                <span className="font-semibold">{i.name}</span>
                <span className="block text-sm text-muted">
                  {i.variantLabel} × {i.quantity}
                </span>
              </span>
              <span className="tnum font-semibold">{formatPKR(i.unitPrice * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <TotalRows totals={{ subtotal: o.subtotal, savings: 0, discount: o.discount, delivery: o.deliveryFee, total: o.total }} couponCode={o.couponCode} />
      </div>
      <div className="panel p-5">
        <h3 className="h-sub mb-3">Delivery to</h3>
        <address className="not-italic text-muted">
          <span className="block font-semibold text-ink">{o.customer.name}</span>
          {o.shipping.address}
          <br />
          {o.shipping.city}
          {o.shipping.province ? `, ${o.shipping.province}` : ""} {o.shipping.postcode}
          <br />
          {o.customer.phone}
        </address>
        <h3 className="h-sub mb-1 mt-5">Method</h3>
        <p className="text-muted">
          {o.delivery.label}, {o.delivery.eta}. Cash on delivery.
        </p>
      </div>
    </div>
  );
}
