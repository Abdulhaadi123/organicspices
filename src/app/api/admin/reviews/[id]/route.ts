import * as z from "zod";
import { adminHandle } from "@/server/admin-route";
import { ok, readBody } from "@/server/http";
import { deleteReview, setReviewStatus } from "@/server/reviews";

type P = { params: Promise<{ id: string | string[] }> };
const idOf = async (ctx: P) => String((await ctx.params).id);

export const PATCH = adminHandle(async (req, ctx) => {
  const { status } = await readBody(req, z.object({ status: z.enum(["pending", "approved", "hidden"]) }));
  return ok({ review: await setReviewStatus(await idOf(ctx as P), status) });
});

export const DELETE = adminHandle(async (_req, ctx) => {
  await deleteReview(await idOf(ctx as P));
  return ok({ deleted: true });
});
