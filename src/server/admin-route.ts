import "server-only";
import type { NextRequest } from "next/server";
import { requireAdmin } from "./admin-session";
import { handle } from "./http";

type Ctx = { params: Promise<Record<string, string | string[]>> };

/** A route only the signed-in owner may call (checked again on every request). */
export function adminHandle(fn: (req: NextRequest, ctx: Ctx, admin: { email: string }) => Promise<Response>) {
  return handle(async (req, ctx) => fn(req, ctx, await requireAdmin()));
}
