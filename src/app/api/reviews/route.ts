import { handle, ok, readBody } from "@/server/http";
import { enforceLimit } from "@/server/rate-limit";
import { approvedReviews, reviewInputSchema, submitReview } from "@/server/reviews";

/** The approved reviews of one product. */
export const GET = handle(async (req) => {
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return ok({ reviews: [] });
  const res = ok({ reviews: await approvedReviews(slug) });
  res.headers.set("Cache-Control", "public, max-age=0, must-revalidate, s-maxage=60");
  return res;
});

/** A customer's review. It is saved as "waiting" and shown only after the owner approves it. */
export const POST = handle(async (req) => {
  await enforceLimit(req, "review", 5, 3600, "You have sent a few reviews already. Please try again later.");
  await submitReview(await readBody(req, reviewInputSchema));
  return ok({ received: true }, { status: 201 });
});
