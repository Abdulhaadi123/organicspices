import * as z from "zod";
import { adminHandle } from "@/server/admin-route";
import { ok, readBody } from "@/server/http";
import { importStarterData, importStatus } from "@/server/seed";

export const GET = adminHandle(async () => ok(await importStatus()));

const schema = z.object({ stock: z.number().int().min(0).max(100_000).default(50), overwrite: z.boolean().default(false) });

/** Copy the catalogue built into the code into the database (safe to repeat: existing items are kept unless told otherwise). */
export const POST = adminHandle(async (req, _ctx, admin) => {
  const input = await readBody(req, schema);
  return ok({ result: await importStarterData(input, admin.email) });
});
