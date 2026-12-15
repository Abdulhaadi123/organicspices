import { adminHandle } from "@/server/admin-route";
import { ok, readBody } from "@/server/http";
import { adminGetOrder, adminOrderPatchSchema, adminUpdateOrder } from "@/server/orders";

type P = { params: Promise<{ id: string | string[] }> };
const idOf = async (ctx: P) => String((await ctx.params).id);

export const GET = adminHandle(async (_req, ctx) => ok({ order: await adminGetOrder(await idOf(ctx as P)) }));

/** Move an order along, mark it paid, or cancel it (which puts its stock back). */
export const PATCH = adminHandle(async (req, ctx) => ok({ order: await adminUpdateOrder(await idOf(ctx as P), await readBody(req, adminOrderPatchSchema)) }));
