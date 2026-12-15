import * as z from "zod";
import { adminHandle } from "@/server/admin-route";
import { categoryInputSchema, createCategory, listCategories, moveCategory } from "@/server/categories";
import { ok, readBody } from "@/server/http";

export const GET = adminHandle(async () => ok({ categories: await listCategories() }));

export const POST = adminHandle(async (req) => ok({ category: await createCategory(await readBody(req, categoryInputSchema)) }, { status: 201 }));

/** Move a shelf up or down the list. */
export const PATCH = adminHandle(async (req) => {
  const { id, direction } = await readBody(req, z.object({ id: z.string().max(60), direction: z.enum(["up", "down"]) }));
  await moveCategory(id, direction);
  return ok({ categories: await listCategories() });
});
