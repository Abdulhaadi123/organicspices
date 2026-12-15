import { handle, ok, readBody } from "@/server/http";
import { cancelOrder, trackOrder, trackSchema } from "@/server/orders";
import { enforceLimit } from "@/server/rate-limit";
import { ApiError } from "@/server/http";

/** A customer cancels their own order (until it is packed) with its number and the email or mobile used at checkout. */
export const POST = handle(async (req) => {
  await enforceLimit(req, "cancel", 10, 600, "Too many attempts. Please wait a few minutes and try again.");
  const { number, contact } = await readBody(req, trackSchema);
  const found = await trackOrder(number, contact);
  if (!found) throw new ApiError(404, "not-found", "We could not find that order.");
  const { order } = await cancelOrder(found.id, { kind: "guest", contact });
  return ok({ order });
});
