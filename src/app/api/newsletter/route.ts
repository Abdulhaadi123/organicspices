import { newsletterSchema, subscribe } from "@/server/community";
import { handle, ok, readBody } from "@/server/http";
import { enforceLimit } from "@/server/rate-limit";

export const POST = handle(async (req) => {
  await enforceLimit(req, "newsletter", 8, 3600, "Too many sign ups from here. Please try again later.");
  const input = await readBody(req, newsletterSchema);
  if (!input.website) await subscribe(input.email);
  return ok({ subscribed: true }, { status: 201 });
});
