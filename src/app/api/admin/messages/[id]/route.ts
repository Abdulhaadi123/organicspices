import * as z from "zod";
import { adminHandle } from "@/server/admin-route";
import { deleteMessage, setMessageStatus } from "@/server/community";
import { ok, readBody } from "@/server/http";

type P = { params: Promise<{ id: string | string[] }> };
const idOf = async (ctx: P) => String((await ctx.params).id);

export const PATCH = adminHandle(async (req, ctx) => {
  const { status } = await readBody(req, z.object({ status: z.enum(["new", "done"]) }));
  return ok({ message: await setMessageStatus(await idOf(ctx as P), status) });
});

export const DELETE = adminHandle(async (_req, ctx) => {
  await deleteMessage(await idOf(ctx as P));
  return ok({ deleted: true });
});
