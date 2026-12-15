import * as z from "zod";
import { NextResponse } from "next/server";
import { checkCredentials, clearAdminCookie, currentAdmin, isSecureRequest, mintAdminSession, revokeAdminSessions, setAdminCookie } from "@/server/admin-session";
import { BackendNotConfiguredError, adminLogin, backendMode } from "@/server/firebase/config";
import { ApiError, assertSameOrigin, errorResponse, handle, ok, readBody } from "@/server/http";
import { enforceLimit } from "@/server/rate-limit";

const schema = z.object({ email: z.string().trim().max(160), password: z.string().max(200) });

/** Who is signed in, and which parts of the backend are on. */
export const GET = handle(
  async () => {
    const admin = await currentAdmin();
    return ok({ admin, database: backendMode(), adminLogin: !!adminLogin() });
  },
  { allowWhenOff: true },
);

/** Sign in as the shop owner. Wrong guesses are limited, and a wrong email and a wrong password look the same. */
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    if (backendMode() === "off") throw new BackendNotConfiguredError();
    if (!adminLogin()) throw new ApiError(503, "admin-off", "The admin sign-in is not set up yet. Add ADMIN_EMAIL and ADMIN_PASSWORD in Vercel (the password needs at least 10 characters).");
    // the limiter keeps its counters in the database; with none, a short in-memory guard still slows guessing
    await enforceLimit(req, "admin-login", 8, 600, "Too many tries. Please wait ten minutes and try again.");
    const { email, password } = await readBody(req, schema);
    if (!checkCredentials(email, password)) throw new ApiError(401, "bad-login", "That email or password is not right.");
    const res = NextResponse.json({ admin: { email: email.trim().toLowerCase() } }, { headers: { "Cache-Control": "no-store" } });
    setAdminCookie(res, mintAdminSession(), isSecureRequest(req));
    return res;
  } catch (e) {
    return errorResponse(e);
  }
}

/** Sign out. This also stops every older copy of the cookie working; only someone who is signed in can do that. */
export async function DELETE(req: Request) {
  try {
    assertSameOrigin(req);
    try {
      if (await currentAdmin()) await revokeAdminSessions();
    } catch (e) {
      console.error("[admin] could not record the sign-out; the cookie was still cleared in this browser:", e);
    }
    const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    clearAdminCookie(res, isSecureRequest(req));
    return res;
  } catch (e) {
    return errorResponse(e);
  }
}
