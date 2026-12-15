import { adminHandle } from "@/server/admin-route";
import { categoryInputSchema, deleteCategory, updateCategory } from "@/server/categories";
import { ok, readBody } from "@/server/http";

type P = { params: Promise<{ id: string | string[] }> };
const idOf = async (ctx: P) => String((await ctx.params).id);

export const PUT = adminHandle(async (req, ctx) => ok({ category: await updateCategory(await idOf(ctx as P), await readBody(req, categoryInputSchema)) }));

export const DELETE = adminHandle(async (_req, ctx) => {
  await deleteCategory(await idOf(ctx as P));
  return ok({ deleted: true });
});
