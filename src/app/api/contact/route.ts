import { messageSchema, saveMessage } from "@/server/community";
import { handle, ok, readBody } from "@/server/http";
import { enforceLimit } from "@/server/rate-limit";

/** The contact form and the bulk orders form. */
export const POST = handle(async (req) => {
  await enforceLimit(req, "contact", 6, 3600, "You have sent a few messages already. Please try again later.");
  const input = await readBody(req, messageSchema);
  if (!input.website) await saveMessage(input); // a filled hidden field means a bot: look successful, store nothing
  return ok({ received: true }, { status: 201 });
});
