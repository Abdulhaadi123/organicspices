"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { adminApi, useAdminResource } from "@/lib/admin/api";
import { formatDateTime, plural } from "@/lib/admin/format";
import { formatPKR } from "@/lib/format";
import { ORDER_STATUSES, STATUS_LABEL, PAYMENT_LABEL, type OrderStatus, type ServerOrder } from "@/lib/commerce/orders";
import { DownloadButton, AdminPage, LoadGate, Pager, Pill, SmallButton, Card, smallInput, td, th, rowCls, tableWrap } from "./ui";
import { paymentTone, statusTone } from "./tones";

const PAGE = 25;

export function Orders() {
  const load = useCallback(() => adminApi.orders(), []);
  const { state, reload } = useAdminResource(load);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  return (
    <AdminPage
      title="Orders"
      intro="Every order placed on the shop, newest first."
      actions={
        <DownloadButton href="/api/admin/orders?format=csv" />
      }
    >
      <LoadGate state={state} reload={reload}>
        {({ orders }) => {
          const counts = orders.reduce<Record<string, number>>((m, o) => ((m[o.status] = (m[o.status] ?? 0) + 1), m), {});
          const q = query.trim().toLowerCase();
          const rows = orders.filter((o) => (filter === "all" || o.status === filter) && (!q || `${o.number} ${o.customer.name} ${o.customer.phone} ${o.customer.email} ${o.shipping.city}`.toLowerCase().includes(q)));
          const pages = Math.max(1, Math.ceil(rows.length / PAGE));
          const shown = rows.slice((Math.min(page, pages) - 1) * PAGE, Math.min(page, pages) * PAGE);
          return (
            <Card flush>
              <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                  <button type="button" className="chip" data-active={filter === "all"} onClick={() => (setFilter("all"), setPage(1))}>
                    All {orders.length}
                  </button>
                  {ORDER_STATUSES.map((s) => (
                    <button key={s} type="button" className="chip" data-active={filter === s} onClick={() => (setFilter(s), setPage(1))}>
                      {STATUS_LABEL[s]} {counts[s] ?? 0}
                    </button>
                  ))}
                </div>
                <label className="ml-auto block w-full sm:w-64">
                  <span className="sr-only">Search orders</span>
                  <input className={`${smallInput} w-full`} type="search" placeholder="Number, name, phone, city" value={query} onChange={(e) => (setQuery(e.target.value), setPage(1))} />
                </label>
              </div>
              {rows.length === 0 ? (
                <p className="p-8 text-center text-muted">{orders.length === 0 ? "No orders yet. They appear here when a customer checks out." : "No orders match this."}</p>
              ) : (
                <div className={tableWrap} tabIndex={0} role="region" aria-label="Table">
                  <table className="w-full min-w-[46rem] border-collapse">
                    <thead>
                      <tr>
                        <th className={th}>Order</th>
                        <th className={th}>Date</th>
                        <th className={th}>Customer</th>
                        <th className={th}>Items</th>
                        <th className={`${th} text-right`}>Total</th>
                        <th className={th}>Status</th>
                        <th className={th}>Payment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((o) => (
                        <tr key={o.id} className={rowCls}>
                          <td className={td}>
                            <Link href={`/admin/orders/${o.id}`} className="font-bold hover:underline">{o.number}</Link>
                          </td>
                          <td className={`${td} whitespace-nowrap text-muted`}>{formatDateTime(o.createdAt)}</td>
                          <td className={td}>
                            <span className="block font-semibold">{o.customer.name}</span>
                            <span className="block text-xs text-muted">{o.shipping.city}</span>
                          </td>
                          <td className={`${td} text-muted`}>{plural(o.items.reduce((n, i) => n + i.quantity, 0), "item")}</td>
                          <td className={`${td} tnum whitespace-nowrap text-right font-bold`}>{formatPKR(o.total)}</td>
                          <td className={td}><Pill tone={statusTone(o.status)}>{STATUS_LABEL[o.status]}</Pill></td>
                          <td className={td}><Pill tone={paymentTone(o.paymentStatus)}>{PAYMENT_LABEL[o.paymentStatus]}</Pill></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager page={Math.min(page, pages)} pages={pages} onPage={setPage} />
            </Card>
          );
        }}
      </LoadGate>
    </AdminPage>
  );
}

/** One order: what was bought, where it goes, and the buttons that move it along. */
export function OrderDetail({ id }: { id: string }) {
  const load = useCallback(async () => {
    const res = await adminApi.orders();
    if (!res.ok) return res;
    const order = res.data.orders.find((o) => o.id === id);
    return order ? { ok: true as const, data: { order } } : { ok: false as const, status: 404, error: "This order could not be found." };
  }, [id]);
  const { state, reload, mutate } = useAdminResource(load);

  return (
    <AdminPage title="Order" intro={<Link href="/admin/orders" className="link">Back to all orders</Link>}>
      <LoadGate state={state} reload={reload}>
        {({ order }) => <OrderView order={order} onChange={(o) => mutate(() => ({ order: o }))} />}
      </LoadGate>
    </AdminPage>
  );
}

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  pending: { to: "confirmed", label: "Confirm order" },
  confirmed: { to: "packed", label: "Mark as packed" },
  packed: { to: "shipped", label: "Mark as on the way" },
  shipped: { to: "delivered", label: "Mark as delivered" },
};

function OrderView({ order, onChange }: { order: ServerOrder; onChange: (o: ServerOrder) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const next = NEXT[order.status];
  const items = useMemo(() => order.items, [order.items]);

  async function update(patch: { status?: OrderStatus; paymentStatus?: "unpaid" | "paid" | "refunded"; note?: string }) {
    setBusy(true);
    setError("");
    const res = await adminApi.updateOrder(order.id, patch);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setNote("");
    setConfirmCancel(false);
    onChange(res.data.order);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold">{order.number}</h2>
              <p className="text-sm text-muted">Placed {formatDateTime(order.createdAt)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Pill tone={statusTone(order.status)}>{STATUS_LABEL[order.status]}</Pill>
              <Pill tone={paymentTone(order.paymentStatus)}>{PAYMENT_LABEL[order.paymentStatus]}</Pill>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-end gap-3">
            {next && (
              <SmallButton tone="red" disabled={busy} onClick={() => update({ status: next.to, note: note.trim() || undefined })}>
                {next.label}
              </SmallButton>
            )}
            {order.status !== "cancelled" && order.status !== "delivered" && (
              <SmallButton tone="danger" disabled={busy} onClick={() => setConfirmCancel(true)}>
                Cancel order
              </SmallButton>
            )}
            {order.paymentStatus === "unpaid" && order.status !== "cancelled" && (
              <SmallButton disabled={busy} onClick={() => update({ paymentStatus: "paid" })}>
                Mark as paid
              </SmallButton>
            )}
            {order.paymentStatus === "paid" && order.status !== "cancelled" && (
              <SmallButton disabled={busy} onClick={() => update({ paymentStatus: "unpaid" })}>
                Mark as not paid
              </SmallButton>
            )}
            {order.paymentStatus === "paid" && order.status === "cancelled" && (
              <SmallButton disabled={busy} onClick={() => update({ paymentStatus: "refunded" })}>
                Mark as refunded
              </SmallButton>
            )}
          </div>
          {order.status !== "cancelled" && order.status !== "delivered" && (
            <label className="mt-4 block max-w-md">
              <span className="mb-1 block text-sm font-bold">Note for the customer (optional)</span>
              <input className={`${smallInput} w-full`} value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="For example: rider will call before arriving" />
            </label>
          )}
          {confirmCancel && (
            <div role="alertdialog" aria-label="Cancel this order" className="mt-5 rounded-md border border-chilli-deep/30 bg-[#f9e3df] p-4">
              <p className="font-bold text-chilli-deep">Cancel {order.number}?</p>
              <p className="mt-1 text-sm">The items go back into stock. A cancelled order cannot be reopened.</p>
              <div className="mt-3 flex gap-3">
                <SmallButton tone="danger" disabled={busy} onClick={() => update({ status: "cancelled", note: note.trim() || undefined })}>
                  Yes, cancel it
                </SmallButton>
                <SmallButton onClick={() => setConfirmCancel(false)}>Keep it</SmallButton>
              </div>
            </div>
          )}
          {error && (
            <p role="alert" className="mt-4 text-sm font-semibold text-chilli-deep">
              {error}
            </p>
          )}
        </Card>

        <Card title="Items" flush>
          <ul>
            {items.map((i) => (
              <li key={`${i.slug}-${i.variantId}`} className="flex items-center justify-between gap-4 border-t border-line px-5 py-3 first:border-t-0">
                <div className="min-w-0">
                  <Link href={`/product/${i.slug}`} className="font-semibold hover:underline">{i.name}</Link>
                  <p className="text-sm text-muted">{i.variantLabel} · {formatPKR(i.unitPrice)} each</p>
                </div>
                <p className="tnum shrink-0 text-right font-bold">
                  {i.quantity} × {formatPKR(i.unitPrice)}
                </p>
              </li>
            ))}
          </ul>
          <dl className="space-y-1.5 border-t border-line px-5 py-4 text-[0.95rem]">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tnum">{formatPKR(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Coupon {order.couponCode}</dt><dd className="tnum">− {formatPKR(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Delivery, {order.delivery.label}</dt><dd className="tnum">{order.deliveryFee ? formatPKR(order.deliveryFee) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 text-lg font-extrabold"><dt>Total</dt><dd className="tnum">{formatPKR(order.total)}</dd></div>
          </dl>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Customer">
          <p className="font-bold">{order.customer.name}</p>
          <p className="mt-1"><a className="link" href={`tel:${order.customer.phone}`}>{order.customer.phone}</a></p>
          <p><a className="link break-all" href={`mailto:${order.customer.email}`}>{order.customer.email}</a></p>
        </Card>
        <Card title="Deliver to">
          <address className="not-italic leading-relaxed">
            {order.shipping.address}
            <br />
            {order.shipping.city}{order.shipping.province ? `, ${order.shipping.province}` : ""} {order.shipping.postcode}
          </address>
          <p className="mt-3 text-sm text-muted">{order.delivery.label}, {order.delivery.eta}. Payment: cash on delivery.</p>
          {order.notes && <p className="mt-3 rounded-md bg-mist p-3 text-sm"><strong>Customer note:</strong> {order.notes}</p>}
        </Card>
        <Card title="History">
          <ol className="space-y-3">
            {[...order.timeline].reverse().map((t, i) => (
              <li key={`${t.at}-${i}`} className="text-sm">
                <p className="font-bold">{STATUS_LABEL[t.status]}</p>
                <p className="text-muted">{formatDateTime(t.at)}{t.note ? ` · ${t.note}` : ""}</p>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
