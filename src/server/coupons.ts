import "server-only";
import * as z from "zod";
import { applyCoupon, type CouponRule } from "@/lib/commerce/coupons";
import { db, rowsOf, valueOf } from "./db";
import { ApiError } from "./http";

/** A coupon as stored (`coupons/{CODE}`): the public rules plus its usage limit and count. */
export interface CouponDoc extends CouponRule {
  usageLimit?: number;
  usageCount: number;
  /** last day it works, YYYY-MM-DD */
  expiresAt?: string;
  createdAt: string;
  updatedAt?: string;
}

const coupons = () => db().collection("coupons");

/** Codes are typed in any case, with stray spaces: they are stored and compared as upper case. */
export const normaliseCode = (raw: string): string => raw.trim().toUpperCase();
export const CODE = /^[A-Z0-9_-]{3,24}$/;
const today = () => new Date().toISOString().slice(0, 10);

/** Why a coupon cannot be used right now, or null when it can. */
export function couponProblem(doc: CouponDoc, now = today()): string | null {
  if (!doc.active) return "That code has ended.";
  if (doc.expiresAt && doc.expiresAt < now) return "That code has ended.";
  if (doc.usageLimit !== undefined && doc.usageCount >= doc.usageLimit) return "That code has been used up.";
  return null;
}

/** What a shopper's browser may know about a coupon (never how often it was used). */
export function publicCoupon(doc: CouponDoc): CouponRule {
  const { code, label, type, value, minSubtotal, maxDiscount, active } = doc;
  return { code, label, type, value, minSubtotal, ...(maxDiscount ? { maxDiscount } : {}), active };
}

export async function getCouponDoc(code: string): Promise<CouponDoc | null> {
  const key = normaliseCode(code);
  if (!CODE.test(key)) return null;
  return valueOf<CouponDoc>(await coupons().doc(key).get());
}

/** The coupon a shopper typed, if it can be used. Every failure is the same friendly message, so codes cannot be guessed. */
export async function checkCoupon(code: string, subtotal?: number): Promise<CouponRule> {
  const doc = await getCouponDoc(code);
  if (!doc) throw new ApiError(404, "not-found", "That code is not valid.");
  const problem = couponProblem(doc);
  if (problem) throw new ApiError(410, "coupon-unavailable", problem);
  if (subtotal !== undefined) {
    const result = applyCoupon(publicCoupon(doc), subtotal);
    if (result.problem) throw new ApiError(422, "coupon-minimum", result.problem);
  }
  return publicCoupon(doc);
}

/* ---------------------------------------------------------------- admin */

const int = (min: number, max: number) =>
  z
    .number("Enter a number.")
    .int("Use a whole number, without decimals.")
    .min(min, min <= 0 ? "This cannot be below 0." : `Enter ${min.toLocaleString("en")} or more.`)
    .max(max, `Use ${max.toLocaleString("en")} or less.`);

const base = z.object({
  label: z.string().trim().min(3, "Describe the coupon in a few words.").max(120),
  type: z.enum(["percent", "fixed", "free-shipping"]),
  value: int(0, 1_000_000),
  minSubtotal: int(0, 10_000_000),
  maxDiscount: int(1, 10_000_000).nullish(),
  active: z.boolean(),
  usageLimit: int(1, 1_000_000).nullish(),
  expiresAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-12-31.")
    .refine((d) => !Number.isNaN(Date.parse(d)), "That date does not exist.")
    .nullish(),
});

const valueRule = (v: { type?: string; value?: number }) => (v.type === "percent" ? (v.value ?? 0) >= 1 && (v.value ?? 0) <= 100 : v.type === "fixed" ? (v.value ?? 0) >= 1 : true);
const valueMessage = { message: "A percentage must be between 1 and 100, and an amount off must be at least 1.", path: ["value"] };

export const couponInputSchema = base
  .extend({ code: z.string().trim().transform(normaliseCode).pipe(z.string().regex(CODE, "Use 3 to 24 letters, numbers, dashes or underscores.")) })
  .refine(valueRule, valueMessage);
export type CouponInput = z.infer<typeof couponInputSchema>;

export const couponPatchSchema = base
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Nothing to change.")
  .refine(valueRule, valueMessage);
export type CouponPatch = z.infer<typeof couponPatchSchema>;

export async function listCoupons(): Promise<CouponDoc[]> {
  return rowsOf<CouponDoc>(await coupons().get()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : a.code.localeCompare(b.code)));
}

function clean(input: Partial<CouponInput>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) if (v !== null && v !== undefined) out[k] = v;
  return out;
}

export async function createCoupon(input: CouponInput): Promise<CouponDoc> {
  const now = new Date().toISOString();
  const doc = { ...clean(input), usageCount: 0, createdAt: now, updatedAt: now } as unknown as CouponDoc;
  try {
    await coupons().doc(input.code).create(doc as unknown as Record<string, unknown>);
  } catch (e) {
    if ((e as { code?: number }).code === 6) throw new ApiError(409, "exists", "There is already a coupon with that code.", { code: "There is already a coupon with that code." });
    throw e;
  }
  return doc;
}

export async function updateCoupon(code: string, patch: CouponPatch): Promise<CouponDoc> {
  const ref = coupons().doc(normaliseCode(code));
  const existing = valueOf<CouponDoc>(await ref.get());
  if (!existing) throw new ApiError(404, "not-found", "That coupon no longer exists.");
  const merged = { ...existing, ...patch } as Record<string, unknown>;
  // an explicit null clears an optional rule
  for (const k of ["maxDiscount", "usageLimit", "expiresAt"] as const) if (patch[k] === null) delete merged[k];
  const next = { ...merged, updatedAt: new Date().toISOString() } as unknown as CouponDoc;
  if (!valueRule(next)) throw new ApiError(422, "invalid", valueMessage.message, { value: valueMessage.message });
  await ref.set(next as unknown as Record<string, unknown>);
  return next;
}

export async function deleteCoupon(code: string): Promise<void> {
  const ref = coupons().doc(normaliseCode(code));
  if (!(await ref.get()).exists) throw new ApiError(404, "not-found", "That coupon no longer exists.");
  await ref.delete();
}
