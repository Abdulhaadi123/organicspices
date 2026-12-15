import * as z from "zod";
import { adminHandle } from "@/server/admin-route";
import { resetContent, saveContent } from "@/server/content";
import { ok, readBody } from "@/server/http";

type P = { params: Promise<{ key: string | string[] }> };
const keyOf = async (ctx: P) => String((await ctx.params).key);

export const PUT = adminHandle(async (req, ctx) => {
  const { value } = await readBody(req, z.object({ value: z.unknown() }));
  await saveContent(await keyOf(ctx as P), value);
  return ok({ saved: true });
});

/** Bring the built-in text back for this page. */
export const DELETE = adminHandle(async (_req, ctx) => {
  await resetContent(await keyOf(ctx as P));
  return ok({ reset: true });
});
