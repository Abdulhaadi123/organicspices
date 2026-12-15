import { handle, ok, readBody } from "@/server/http";
import { enforceLimit } from "@/server/rate-limit";
import { logSearch, searchLogSchema } from "@/server/searches";

/** Counts what visitors search for. Nothing about the visitor is kept. */
export const POST = handle(async (req) => {
  await enforceLimit(req, "search-log", 60, 600, "Too many searches.");
  const { q, results } = await readBody(req, searchLogSchema);
  return ok({ saved: await logSearch(q, results) });
});
