import { adminHandle } from "@/server/admin-route";
import { collectionInputSchema, deleteCollection, updateCollection } from "@/server/collections";
import { ok, readBody } from "@/server/http";

type P = { params: Promise<{ slug: string | string[] }> };
const slugOf = async (ctx: P) => String((await ctx.params).slug);

export const PUT = adminHandle(async (req, ctx) => ok({ collection: await updateCollection(await slugOf(ctx as P), await readBody(req, collectionInputSchema)) }));

export const DELETE = adminHandle(async (_req, ctx) => {
  await deleteCollection(await slugOf(ctx as P));
  return ok({ deleted: true });
});
