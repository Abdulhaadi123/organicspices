import type { OrderStatus, PaymentStatus } from "@/lib/commerce/orders";

export const statusTone = (s: OrderStatus): "neutral" | "good" | "warn" | "bad" | "info" => (s === "pending" ? "warn" : s === "confirmed" || s === "packed" ? "info" : s === "shipped" ? "info" : s === "delivered" ? "good" : "bad");
export const paymentTone = (s: PaymentStatus): "neutral" | "good" | "warn" | "bad" | "info" => (s === "paid" ? "good" : s === "refunded" ? "bad" : "warn");
