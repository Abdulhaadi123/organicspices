import "server-only";
import type { ServerOrder } from "@/lib/commerce/orders";
import { listSubscribers, listMessages } from "./community";
import { adminListOrders } from "./orders";
import { adminListProducts } from "./product-admin";
import { adminListReviews } from "./reviews";
import { getSavedSettings } from "./settings";

export interface Overview {
  today: { orders: number; revenue: number };
  week: { orders: number; revenue: number };
  month: { orders: number; revenue: number };
  /** orders waiting for the owner's attention */
  toHandle: number;
  daily: { date: string; orders: number; revenue: number }[];
  byStatus: Record<string, number>;
  topProducts: { slug: string; name: string; quantity: number; revenue: number }[];
  lowStock: { slug: string; name: string; size: string; stock: number }[];
  pendingReviews: number;
  newMessages: number;
  subscribers: number;
  recent: ServerOrder[];
  products: { total: number; hidden: number };
}

const day = (iso: string) => iso.slice(0, 10);

export async function adminOverview(): Promise<Overview> {
  const [orders, products, reviews, messages, subscribers, settings] = await Promise.all([adminListOrders(), adminListProducts(), adminListReviews(), listMessages(), listSubscribers(), getSavedSettings()]);
  const live = orders.filter((o) => o.status !== "cancelled");
  const now = Date.now();
  const since = (days: number) => new Date(now - (days - 1) * 86_400_000).toISOString().slice(0, 10);
  const sum = (list: ServerOrder[]) => ({ orders: list.length, revenue: list.reduce((n, o) => n + o.total, 0) });

  const daily = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(now - (29 - i) * 86_400_000).toISOString().slice(0, 10);
    return { date, ...sum(live.filter((o) => day(o.createdAt) === date)) };
  });

  const byStatus: Record<string, number> = {};
  for (const o of orders) byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;

  const sold = new Map<string, { slug: string; name: string; quantity: number; revenue: number }>();
  for (const o of live.filter((o) => day(o.createdAt) >= since(30))) {
    for (const i of o.items) {
      const row = sold.get(i.slug) ?? { slug: i.slug, name: i.name, quantity: 0, revenue: 0 };
      row.quantity += i.quantity;
      row.revenue += i.quantity * i.unitPrice;
      sold.set(i.slug, row);
    }
  }

  const lowStock = products
    .filter((p) => p.published !== false)
    .flatMap((p) => p.variants.filter((v) => v.stock !== undefined && v.stock <= settings.lowStock).map((v) => ({ slug: p.slug, name: p.name, size: v.label, stock: v.stock as number })))
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 12);

  return {
    today: sum(live.filter((o) => day(o.createdAt) === since(1))),
    week: sum(live.filter((o) => day(o.createdAt) >= since(7))),
    month: sum(live.filter((o) => day(o.createdAt) >= since(30))),
    toHandle: orders.filter((o) => o.status === "pending").length,
    daily,
    byStatus,
    topProducts: [...sold.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 8),
    lowStock,
    pendingReviews: reviews.filter((r) => r.status === "pending").length,
    newMessages: messages.filter((m) => m.status === "new").length,
    subscribers: subscribers.length,
    recent: orders.slice(0, 6),
    products: { total: products.length, hidden: products.filter((p) => p.published === false).length },
  };
}
