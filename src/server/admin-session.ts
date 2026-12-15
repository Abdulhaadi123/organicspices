import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { db } from "./db";
import { adminLogin, backendMode } from "./firebase/config";
import { ApiError } from "./http";

/**
 * The owner's sign-in for /admin. There is one account: the email and password in ADMIN_EMAIL and ADMIN_PASSWORD
 * (set in Vercel, never in the code). After a correct sign-in the server gives the browser a signed cookie that
 * JavaScript cannot read. The cookie is signed with a key made from the email and password, so changing the password
 * signs everybody out at once. Customer accounts are a separate, later piece of work.
 */
export const ADMIN_COOKIE = "os_admin";
const DAYS = Math.min(30, Math.max(1, Number(process.env.ADMIN_SESSION_DAYS) || 7));

const key = (login: { email: string; password: string }) => createHmac("sha256", "organic-spices-admin-v1").update(`${login.email}\n${login.password}`).digest();
const sign = (login: { email: string; password: string }, text: string) => createHmac("sha256", key(login)).update(text).digest("base64url");

const equal = (a: string, b: string): boolean => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** True when the email and password are the owner's. Both are always compared, so timing says nothing. */
export function checkCredentials(email: string, password: string): boolean {
  const login = adminLogin();
  if (!login) return false;
  const emailOk = equal(email.trim().toLowerCase(), login.email);
  const passwordOk = equal(password, login.password);
  return emailOk && passwordOk;
}

const revocation = () => db().collection("meta").doc("adminSession");

/** When the owner last signed out. A cookie made before that moment no longer works, wherever a copy of it is. */
async function signedOutAt(): Promise<number> {
  if (backendMode() === "off") return 0;
  return Number((await revocation().get()).data()?.signedOutAt) || 0;
}

/** Signs the owner out everywhere: every cookie made so far stops working (a copy that was stolen or left on another computer too). */
export async function revokeAdminSessions(): Promise<void> {
  await revocation().set({ signedOutAt: Date.now() });
}

/** The cookie value and its lifetime in seconds. */
export function mintAdminSession(): { value: string; maxAge: number } {
  const login = adminLogin();
  if (!login) throw new ApiError(503, "admin-off", "The admin sign-in is not set up. Add ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) in Vercel.");
  const maxAge = DAYS * 24 * 60 * 60;
  // email, when it was made (milliseconds), when it expires (seconds)
  const body = `${login.email}.${Date.now()}.${Math.floor(Date.now() / 1000) + maxAge}`;
  return { value: `${Buffer.from(body).toString("base64url")}.${sign(login, body)}`, maxAge };
}

/** The cookie is marked "secure" whenever the shop is served over https (always, on Vercel). */
export const isSecureRequest = (req: Request): boolean => new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";

export function setAdminCookie(res: NextResponse, session: { value: string; maxAge: number }, secure: boolean): void {
  res.cookies.set(ADMIN_COOKIE, session.value, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: session.maxAge });
}

export function clearAdminCookie(res: NextResponse, secure: boolean): void {
  res.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 });
}

/** The signed-in owner's email, or null. */
export async function currentAdmin(): Promise<{ email: string } | null> {
  const login = adminLogin();
  if (!login) return null;
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!value) return null;
  const [encoded, signature] = value.split(".");
  if (!encoded || !signature) return null;
  let body = "";
  try {
    body = Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return null;
  }
  if (!equal(signature, sign(login, body))) return null;
  const parts = body.split(".");
  const exp = Number(parts.pop());
  const madeAt = Number(parts.pop());
  const email = parts.join(".");
  if (!Number.isFinite(exp) || !Number.isFinite(madeAt) || exp * 1000 < Date.now() || email !== login.email) return null;
  if (madeAt <= (await signedOutAt())) return null;
  return { email };
}

export async function requireAdmin(): Promise<{ email: string }> {
  const admin = await currentAdmin();
  if (!admin) throw new ApiError(401, "signed-out", "Please sign in to continue.");
  return admin;
}
