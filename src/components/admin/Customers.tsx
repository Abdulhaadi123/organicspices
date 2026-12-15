"use client";

import { useCallback, useMemo, useState } from "react";
import { adminApi, useAdminResource } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import { formatPKR } from "@/lib/format";
import { AdminPage, Card, LoadGate, Pager, rowCls, smallInput, tableWrap, td, th } from "./ui";
import type { ServerOrder } from "@/lib/commerce/orders";

const PAGE = 25;

interface Customer {
  key: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  orders: number;
  spent: number;
  last: string;
}

/** Customers are built from orders: the same phone number or email is one person. Cancelled orders do not count towards spending. */
function fromOrders(orders: ServerOrder[]): Customer[] {
  const map = new Map<string, Customer>();
  for (const o of orders) {
    const key = o.customer.phone.replace(/\D/g, "").slice(-10) || o.customer.email.toLowerCase();
    const c = map.get(key) ?? { key, name: o.customer.name, email: o.customer.email, phone: o.customer.phone, city: o.shipping.city, orders: 0, spent: 0, last: o.createdAt };
    c.orders += 1;
    if (o.status !== "cancelled") c.spent += o.total;
    if (o.createdAt > c.last) {
      c.last = o.createdAt;
      c.name = o.customer.name;
      c.email = o.customer.email;
      c.city = o.shipping.city;
    }
    map.set(key, c);
  }
  return [...map.values()].sort((a, b) => b.spent - a.spent);
}

export function Customers() {
  const load = useCallback(() => adminApi.orders(), []);
  const { state, reload } = useAdminResource(load);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  return (
    <AdminPage title="Customers" intro="People who have ordered, from the biggest spender down. This list is built from your orders; there are no customer accounts yet.">
      <LoadGate state={state} reload={reload}>
        {({ orders }) => <List customers={fromOrders(orders)} query={query} setQuery={setQuery} page={page} setPage={setPage} />}
      </LoadGate>
    </AdminPage>
  );
}

function List({ customers, query, setQuery, page, setPage }: { customers: Customer[]; query: string; setQuery: (q: string) => void; page: number; setPage: (n: number) => void }) {
  const q = query.trim().toLowerCase();
  const rows = useMemo(() => customers.filter((c) => !q || `${c.name} ${c.email} ${c.phone} ${c.city}`.toLowerCase().includes(q)), [customers, q]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * PAGE, cur * PAGE);
  return (
    <Card flush>
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
        <label className="block w-full sm:w-72">
          <span className="sr-only">Search customers</span>
          <input className={`${smallInput} w-full`} type="search" placeholder="Name, phone, email or city" value={query} onChange={(e) => (setQuery(e.target.value), setPage(1))} />
        </label>
        <p className="ml-auto text-sm text-muted">{rows.length} customers</p>
      </div>
      {rows.length === 0 ? (
        <p className="p-8 text-center text-muted">{customers.length === 0 ? "No one has ordered yet." : "No customers match this."}</p>
      ) : (
        <div className={tableWrap} tabIndex={0} role="region" aria-label="Table">
          <table className="w-full min-w-[42rem] border-collapse">
            <thead>
              <tr>
                <th className={th}>Customer</th>
                <th className={th}>Contact</th>
                <th className={th}>City</th>
                <th className={`${th} text-right`}>Orders</th>
                <th className={`${th} text-right`}>Spent</th>
                <th className={th}>Last order</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.key} className={rowCls}>
                  <td className={`${td} font-bold`}>{c.name}</td>
                  <td className={td}>
                    <a href={`tel:${c.phone}`} className="link block">{c.phone}</a>
                    <a href={`mailto:${c.email}`} className="link block break-all text-sm">{c.email}</a>
                  </td>
                  <td className={`${td} text-muted`}>{c.city}</td>
                  <td className={`${td} tnum text-right`}>{c.orders}</td>
                  <td className={`${td} tnum whitespace-nowrap text-right font-bold`}>{formatPKR(c.spent)}</td>
                  <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(c.last)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={cur} pages={pages} onPage={setPage} />
    </Card>
  );
}
