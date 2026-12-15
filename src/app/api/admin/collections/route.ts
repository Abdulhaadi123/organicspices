import * as z from "zod";
import { adminHandle } from "@/server/admin-route";
import { collectionInputSchema, createCollection, listCollections, moveCollection } from "@/server/collections";
import { ok, readBody } from "@/server/http";

export const GET = adminHandle(async () => ok({ collections: await listCollections() }));

export const POST = adminHandle(async (req) => ok({ collection: await createCollection(await readBody(req, collectionInputSchema)) }, { status: 201 }));

export const PATCH = adminHandle(async (req) => {
  const { slug, direction } = await readBody(req, z.object({ slug: z.string().max(80), direction: z.enum(["up", "down"]) }));
  await moveCollection(slug, direction);
  return ok({ collections: await listCollections() });
});
