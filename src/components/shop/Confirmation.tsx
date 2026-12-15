"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, Package } from "lucide-react";
import { BRAND } from "@/data/brand";
import { useHydrated } from "@/hooks/useHydrated";
import { useShopperStore } from "@/store/useShopperStore";
import { EmptyState } from "@/components/ui/EmptyState";
import { OrderDetails, OrderTimeline, stepOf } from "./OrderSummary";

export function Confirmation() {
  const hydrated = useHydrated();
  const ref = useSearchParams().get("ref");
  const order = useShopperStore((s) => s.orders.find((o) => o.ref === ref));
  if (!hydrated) return <div className="min-h-[60vh]" />;

  if (!order)
    return (
      <EmptyState page icon={<Package className="h-6 w-6" />} title="We could not find that order" text="Orders are saved only on the device where they were placed.">
        <Link href="/shop" className="btn btn-primary">
          Shop all products
        </Link>
      </EmptyState>
    );

  return (
    <div className="mx-auto max-w-4xl text-center">
      <CircleCheck className="mx-auto h-14 w-14 text-ink" aria-hidden="true" />
      <h1 className="h-page mt-3">Thank you, {order.customer.name.split(" ")[0]}</h1>
      <p className="lead mx-auto mt-3">
        Your order number is <strong className="text-ink">{order.ref}</strong>.{" "}
        {order.server ? "We will call or message the mobile number on the order to confirm it before it is sent. You pay the rider in cash when it arrives." : BRAND.preview ? "This was a test order, so nothing has been sent or charged." : "We will call to confirm before it is sent."}
      </p>
      <div className="my-8">
        <OrderTimeline step={order.server ? stepOf(order.server.status) : 0} />
      </div>
      <OrderDetails order={order} />
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-primary">
          Continue shopping
        </Link>
        <Link href={`/track-order?ref=${order.ref}`} className="btn btn-secondary">
          Track this order
        </Link>
      </div>
    </div>
  );
}
