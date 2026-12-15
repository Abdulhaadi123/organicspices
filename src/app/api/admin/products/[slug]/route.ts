import { adminHandle } from "@/server/admin-route";
import { ok, readBody } from "@/server/http";
import { deleteProduct, productInputSchema, productQuickSchema, quickUpdateProduct, updateProduct } from "@/server/product-admin";

type P = { params: Promise<{ slug: string | string[] }> };
const slugOf = async (ctx: P) => String((await ctx.params).slug);

/** Save the whole product form. */
export const PUT = adminHandle(async (req, ctx) => ok({ product: await updateProduct(await slugOf(ctx as P), await readBody(req, productInputSchema)) }));

/** A quick change from the tables: shown or hidden, a size's price or stock. */
export const PATCH = adminHandle(async (req, ctx) => ok({ product: await quickUpdateProduct(await slugOf(ctx as P), await readBody(req, productQuickSchema)) }));

export const DELETE = adminHandle(async (_req, ctx) => {
  await deleteProduct(await slugOf(ctx as P));
  return ok({ deleted: true });
});
