import * as z from "zod";
import { adminHandle } from "@/server/admin-route";
import { ok, readBody } from "@/server/http";
import { movePictures, pictureStatus } from "@/server/pictures";
import { enforceLimit } from "@/server/rate-limit";

/** Pictures can take a few seconds each, and a batch runs several at once. */
export const maxDuration = 60;

export const GET = adminHandle(async () => ok({ pictures: await pictureStatus() }));

const schema = z.object({ limit: z.number().int().min(1).max(40).default(24) });

/** Move the next few of the site's own pictures onto Cloudinary (the admin page calls this until none are left). */
export const POST = adminHandle(async (req) => {
  await enforceLimit(req, "pictures", 120, 3600, "That is a lot of picture moves in one hour. Please try again in a little while.");
  const input = await readBody(req, schema);
  return ok({ result: await movePictures({ origin: req.nextUrl.origin, limit: input.limit }) });
});
