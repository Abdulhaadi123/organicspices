import { handle, ok, readBody } from "@/server/http";
import { placeOrder, placeOrderSchema } from "@/server/orders";
import { enforceLimit } from "@/server/rate-limit";

/** Place an order (guests too). Prices, stock, coupon and delivery are all decided here, never trusted from the browser. */
export const POST = handle(async (req) => {
  // generous on purpose: many customers share one mobile-carrier address in Pakistan
  await enforceLimit(req, "order", 25, 3600, "You have placed a lot of orders in a short time. Please try again in a while, or contact us.");
  const input = await readBody(req, placeOrderSchema);
  const { order, fresh } = await placeOrder(input);
  return ok({ order, fresh }, { status: fresh ? 201 : 200 });
});
