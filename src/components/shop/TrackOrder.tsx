"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BRAND } from "@/data/brand";
import { useHydrated } from "@/hooks/useHydrated";
import { api } from "@/lib/api";
import type { Order } from "@/lib/commerce/order";
import { STATUS_LABEL, isCancellable, type ServerOrder } from "@/lib/commerce/orders";
import { useShopperStore } from "@/store/useShopperStore";
import { Input } from "@/components/ui/Field";
import { OrderDetails, OrderTimeline, stepOf } from "./OrderSummary";

const digits = (s: string) => s.replace(/\D/g, "").slice(-10);

const asOrder = (o: ServerOrder): Order => ({
  ref: o.number,
  placedAt: o.createdAt,
  customer: { name: o.customer.name, phone: o.customer.phone, email: o.customer.email, address: o.shipping.address, city: o.shipping.city, province: o.shipping.province, postcode: o.shipping.postcode, notes: o.notes ?? "" },
  method: o.delivery.id,
  lines: [],
  server: o,
});

const date = (iso: string) => new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" });

export function TrackOrder() {
  return BRAND.live ? <LiveTrack /> : <LocalTrack />;
}

/** The shop is connected to its database: the order is looked up there, with its number and the mobile or email used at checkout. */
function LiveTrack() {
  const initial = useSearchParams().get("ref") ?? "";
  const savedContact = useShopperStore((s) => s.orders.find((o) => o.ref.toLowerCase() === initial.toLowerCase())?.customer.phone ?? "");
  const [found, setFound] = useState<ServerOrder | null>(null);
  const [looked, setLooked] = useState<{ number: string; contact: string } | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  async function lookup(number: string, contact: string) {
    setBusy(true);
    setMessage("");
    setFound(null);
    const res = await api<{ order: ServerOrder | null }>("POST", "/api/orders/track", { number, contact });
    setBusy(false);
    setLooked({ number, contact });
    if (!res.ok) return setMessage(res.error);
    if (!res.data.order) return setMessage("No order matches that number and mobile or email. Check both and try again.");
    setFound(res.data.order);
  }

  async function cancel() {
    if (!looked) return;
    setBusy(true);
    const res = await api<{ order: ServerOrder }>("POST", "/api/orders/cancel", looked);
    setBusy(false);
    setConfirmCancel(false);
    if (!res.ok) return setMessage(res.error);
    setFound(res.data.order);
  }

  return (
    <div className="mx-auto max-w-4xl">
      <form
        className="panel mx-auto grid max-w-2xl gap-4 p-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          void lookup(String(data.get("ref")).trim(), String(data.get("contact")).trim());
        }}
      >
        <Input label="Order number" name="ref" placeholder="OS-10042" defaultValue={initial} autoCapitalize="characters" />
        <Input label="Mobile number or email on the order" name="contact" autoComplete="off" placeholder="0300 1234567" defaultValue={savedContact} />
        <button type="submit" className="btn btn-primary sm:col-span-2" disabled={busy}>
          {busy ? "Looking" : "Track order"}
        </button>
      </form>

      <div aria-live="polite" className="mt-8">
        {message && <p className="text-center text-muted">{message}</p>}
        {found && (
          <>
            <h2 className="h-section text-center">Order {found.number}</h2>
            <p className="mt-1 text-center text-muted">Placed on {date(found.createdAt)}</p>
            <p className="mb-8 mt-1 text-center font-semibold">{found.status === "cancelled" ? "This order was cancelled." : STATUS_LABEL[found.status] === "New" ? "Waiting for our confirmation" : STATUS_LABEL[found.status]}</p>
            {found.status !== "cancelled" && (
              <div className="mb-8">
                <OrderTimeline step={stepOf(found.status)} />
              </div>
            )}
            <OrderDetails order={asOrder(found)} />
            {isCancellable(found) && (
              <div className="mt-6 text-center">
                {confirmCancel ? (
                  <div role="alertdialog" aria-label="Cancel this order" className="mx-auto max-w-md rounded-lg bg-mist p-4">
                    <p className="font-semibold">Cancel order {found.number}?</p>
                    <p className="mt-1 text-sm text-muted">This cannot be undone. You can place a new order any time.</p>
                    <div className="mt-3 flex justify-center gap-3">
                      <button type="button" className="btn btn-primary" onClick={() => void cancel()} disabled={busy}>
                        Yes, cancel it
                      </button>
                      <button type="button" className="btn btn-secondary" onClick={() => setConfirmCancel(false)}>
                        Keep it
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" className="btn btn-secondary" onClick={() => setConfirmCancel(true)}>
                    Cancel this order
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** Not connected: only orders placed on this device can be found. */
function LocalTrack() {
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
            <p className="mb-8 mt-1 text-center text-muted">Placed on {date(found.placedAt)}</p>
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
