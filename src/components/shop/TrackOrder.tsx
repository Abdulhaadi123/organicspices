"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { useShopperStore } from "@/store/useShopperStore";
import { Input } from "@/components/ui/Field";
import { OrderDetails, OrderTimeline } from "./OrderSummary";

const digits = (s: string) => s.replace(/\D/g, "").slice(-10);

export function TrackOrder() {
  const hydrated = useHydrated();
  const orders = useShopperStore((s) => s.orders);
  const initial = useSearchParams().get("ref") ?? "";
  const [query, setQuery] = useState<{ ref: string; phone: string } | null>(null);
  const found = query && orders.find((o) => o.ref.toLowerCase() === query.ref.toLowerCase() && digits(o.customer.phone) === digits(query.phone));

  return (
    <div className="mx-auto max-w-4xl">
      <form
        className="panel mx-auto grid max-w-2xl gap-4 p-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setQuery({ ref: String(data.get("ref")).trim(), phone: String(data.get("phone")) });
        }}
      >
        <Input label="Order number" name="ref" placeholder="OS-AB12CD" defaultValue={initial} autoCapitalize="characters" />
        <Input label="Mobile number on the order" name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" />
        <button type="submit" className="btn btn-primary sm:col-span-2" disabled={!hydrated}>
          Track order
        </button>
      </form>

      <div aria-live="polite" className="mt-8">
        {query && !found && <p className="text-center text-muted">No order matches that number and mobile. Check both and try again.</p>}
        {found && (
          <>
            <h2 className="h-section text-center">Order {found.ref}</h2>
            <p className="mb-8 mt-1 text-center text-muted">Placed on {new Date(found.placedAt).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" })}</p>
            <div className="mb-8">
              <OrderTimeline step={0} />
            </div>
            <OrderDetails order={found} />
          </>
        )}
      </div>
    </div>
  );
}
