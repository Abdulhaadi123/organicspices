"use client";

import { useCallback } from "react";
import Link from "next/link";
import { adminApi, useAdminResource, type OverviewData } from "@/lib/admin/api";
import { formatDate, plural, timeAgo } from "@/lib/admin/format";
import { formatPKR } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/commerce/orders";
import { ImportCard } from "./ImportCard";
import { PicturesCard } from "./PicturesCard";
import { Card, LoadGate, Pill, StatTile, SmallButton, AdminPage } from "./ui";
import { statusTone } from "./tones";

/** Revenue for each of the last 30 days as plain bars. Hover or focus a bar to read its day. */
function DailyBars({ data }: { data: OverviewData["daily"] }) {
  const max = Math.max(1, ...data.map((d) => d.revenue));
  return (
    <div>
      <div className="flex h-36 items-end gap-[3px]" role="img" aria-label={`Sales for the last 30 days, ${formatPKR(data.reduce((n, d) => n + d.revenue, 0))} in total`}>
        {data.map((d) => (
          <div key={d.date} className="group relative flex h-full flex-1 items-end" title={`${formatDate(d.date)}: ${formatPKR(d.revenue)}, ${plural(d.orders, "order")}`}>
            <div className="w-full rounded-t-[2px] bg-chilli/80 group-hover:bg-chilli" style={{ height: `${Math.max(d.revenue ? 4 : 1, (d.revenue / max) * 100)}%`, opacity: d.revenue ? 1 : 0.25 }} />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-muted">
        <span>{formatDate(data[0].date)}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

export function Overview() {
  const load = useCallback(() => adminApi.overview(), []);
  const { state, reload } = useAdminResource(load);
  const status = useAdminResource(adminApi.importStatus);

  return (
    <AdminPage title="Overview" intro="How the shop is doing, and what needs you today.">
      {status.state.status === "ready" && !status.state.data.imported && (
        <div className="mb-6">
          <ImportCard
            onDone={() => {
              void status.reload();
              void reload();
            }}
          />
        </div>
      )}
      {status.state.status === "ready" && status.state.data.imported && (
        <div className="mb-6 empty:hidden">
          <PicturesCard hideWhenDone />
        </div>
      )}
      <LoadGate state={state} reload={reload}>
        {({ overview: o }) => (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatTile label="Sales today" value={formatPKR(o.today.revenue)} hint={plural(o.today.orders, "order")} />
              <StatTile label="Sales, 7 days" value={formatPKR(o.week.revenue)} hint={plural(o.week.orders, "order")} />
              <StatTile label="Sales, 30 days" value={formatPKR(o.month.revenue)} hint={plural(o.month.orders, "order")} />
              <StatTile label="New orders to handle" value={o.toHandle} tone={o.toHandle ? "warn" : undefined} hint={o.toHandle ? "Waiting to be confirmed" : "All caught up"} />
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <Card title="Sales, last 30 days">
                <DailyBars data={o.daily} />
              </Card>
              <Card title="Needs attention">
                <ul className="space-y-2.5 text-[0.95rem]">
                  <li className="flex items-center justify-between gap-3">
                    <Link href="/admin/orders" className="link">New orders</Link>
                    <Pill tone={o.toHandle ? "warn" : "neutral"}>{o.toHandle}</Pill>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <Link href="/admin/reviews" className="link">Reviews waiting</Link>
                    <Pill tone={o.pendingReviews ? "warn" : "neutral"}>{o.pendingReviews}</Pill>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <Link href="/admin/messages" className="link">Unanswered messages</Link>
                    <Pill tone={o.newMessages ? "warn" : "neutral"}>{o.newMessages}</Pill>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <Link href="/admin/inventory" className="link">Sizes running low</Link>
                    <Pill tone={o.lowStock.length ? "bad" : "neutral"}>{o.lowStock.length}</Pill>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <Link href="/admin/newsletter" className="link">Newsletter readers</Link>
                    <Pill>{o.subscribers}</Pill>
                  </li>
                </ul>
              </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <Card title="Latest orders" actions={<Link href="/admin/orders" className="link text-sm font-bold">All orders</Link>} flush>
                {o.recent.length === 0 ? (
                  <p className="p-5 text-muted">No orders yet. They will show here as soon as someone checks out.</p>
                ) : (
                  <ul>
                    {o.recent.map((r) => (
                      <li key={r.id} className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 first:border-t-0">
                        <div className="min-w-0">
                          <Link href={`/admin/orders/${r.id}`} className="font-bold hover:underline">{r.number}</Link>
                          <p className="truncate text-sm text-muted">{r.customer.name}, {r.shipping.city} · {timeAgo(r.createdAt)}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="tnum font-bold">{formatPKR(r.total)}</p>
                          <Pill tone={statusTone(r.status)}>{STATUS_LABEL[r.status]}</Pill>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              <Card title="Best sellers, 30 days" flush>
                {o.topProducts.length === 0 ? (
                  <p className="p-5 text-muted">Sales by product show here once orders come in.</p>
                ) : (
                  <ul>
                    {o.topProducts.map((p) => (
                      <li key={p.slug} className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 first:border-t-0">
                        <Link href={`/product/${p.slug}`} className="min-w-0 truncate font-semibold hover:underline">{p.name}</Link>
                        <span className="tnum shrink-0 text-sm text-muted">{p.quantity} sold · {formatPKR(p.revenue)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            {o.lowStock.length > 0 && (
              <Card title="Running low" actions={<Link href="/admin/inventory" className="link text-sm font-bold">Open stock</Link>} flush>
                <ul>
                  {o.lowStock.map((l) => (
                    <li key={`${l.slug}-${l.size}`} className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 first:border-t-0">
                      <span className="min-w-0 truncate">{l.name}, {l.size}</span>
                      <Pill tone={l.stock === 0 ? "bad" : "warn"}>{l.stock === 0 ? "Sold out" : `${l.stock} left`}</Pill>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            <SmallButton onClick={() => void reload()}>Refresh</SmallButton>
          </div>
        )}
      </LoadGate>
    </AdminPage>
  );
}
