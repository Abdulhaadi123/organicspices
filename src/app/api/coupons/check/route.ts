import * as z from "zod";
import { checkCoupon } from "@/server/coupons";
import { handle, ok, readBody } from "@/server/http";
import { enforceLimit } from "@/server/rate-limit";

const schema = z.object({ code: z.string().trim().min(1).max(40), subtotal: z.number().int().min(0).max(100_000_000).optional() });

/** Is this code usable? Answers with the rules of the coupon, never how often it has been used. */
export const POST = handle(async (req) => {
  await enforceLimit(req, "coupon", 30, 600, "Too many tries. Please wait a few minutes and try again.");
  const { code, subtotal } = await readBody(req, schema);
  return ok({ coupon: await checkCoupon(code, subtotal) });
});
