import { adminHandle } from "@/server/admin-route";
import { couponPatchSchema, deleteCoupon, updateCoupon } from "@/server/coupons";
import { ok, readBody } from "@/server/http";

type P = { params: Promise<{ code: string | string[] }> };
const codeOf = async (ctx: P) => String((await ctx.params).code);

export const PATCH = adminHandle(async (req, ctx) => ok({ coupon: await updateCoupon(await codeOf(ctx as P), await readBody(req, couponPatchSchema)) }));

export const DELETE = adminHandle(async (_req, ctx) => {
  await deleteCoupon(await codeOf(ctx as P));
  return ok({ deleted: true });
});
