import { adminHandle } from "@/server/admin-route";
import { couponInputSchema, createCoupon, listCoupons } from "@/server/coupons";
import { ok, readBody } from "@/server/http";

export const GET = adminHandle(async () => ok({ coupons: await listCoupons() }));

export const POST = adminHandle(async (req) => ok({ coupon: await createCoupon(await readBody(req, couponInputSchema)) }, { status: 201 }));
