import { NextResponse } from "next/server";
import { adminHandle } from "@/server/admin-route";
import { toCsv } from "@/server/csv";
import { ok } from "@/server/http";
import { adminListOrders } from "@/server/orders";

export const GET = adminHandle(async (req) => {
  const orders = await adminListOrders();
  if (new URL(req.url).searchParams.get("format") !== "csv") return ok({ orders });
  const csv = toCsv(
    ["order", "date", "status", "payment", "name", "phone", "email", "city", "address", "items", "subtotal", "discount", "delivery", "total", "coupon"],
    orders.map((o) => [o.number, o.createdAt.slice(0, 10), o.status, o.paymentStatus, o.customer.name, o.customer.phone, o.customer.email, o.shipping.city, o.shipping.address, o.items.map((i) => `${i.quantity} x ${i.name} (${i.variantLabel})`).join("; "), o.subtotal, o.discount, o.deliveryFee, o.total, o.couponCode ?? ""]),
  );
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="orders.csv"', "Cache-Control": "no-store" } });
});
