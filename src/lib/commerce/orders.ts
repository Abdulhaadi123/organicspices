/** The shape of an order saved on the server, and the words used for its stages. Shared by the shop and the admin. */

export type OrderStatus = "pending" | "confirmed" | "packed" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refunded";

export const ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"];
export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "New",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
export const PAYMENT_LABEL: Record<PaymentStatus, string> = { unpaid: "To pay on delivery", paid: "Paid", refunded: "Refunded" };

/** What the customer sees while their parcel moves along. */
export const TRACK_STEPS: OrderStatus[] = ["pending", "packed", "shipped", "delivered"];

export interface OrderItem {
  slug: string;
  name: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  image?: string;
}

export interface TimelineEntry {
  status: OrderStatus;
  at: string;
  note?: string;
}

export interface ServerOrder {
  id: string;
  /** shown to the customer, like OS-10042 */
  number: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: "cod";
  customer: { name: string; email: string; phone: string };
  shipping: { address: string; city: string; province: string; postcode: string };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  total: number;
  delivery: { id: "standard" | "express"; label: string; eta: string };
  notes?: string;
  timeline: TimelineEntry[];
}

export const FIRST_ORDER_NUMBER = 10000;
export const ORDER_PREFIX = "OS-";
export const formatOrderNumber = (n: number) => `${ORDER_PREFIX}${n}`;

/** A customer may cancel online until the parcel is packed. */
export const isCancellable = (o: Pick<ServerOrder, "status">) => o.status === "pending" || o.status === "confirmed";
