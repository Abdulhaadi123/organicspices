/** Checkout fields, their rules and the shape of a placed order. */
import { z } from "zod";
import type { ServerOrder } from "./orders";
import { plainMessage } from "../validation";
import type { CartLine, DeliveryMethod } from "./pricing";

const PK_MOBILE = /^(?:\+92|0092|92|0)3\d{9}$/;

export const phoneSchema = z
  .string()
  .transform((v) => v.replace(/[\s()-]/g, ""))
  .refine((v) => PK_MOBILE.test(v), "Enter a Pakistani mobile number, for example 0300 1234567.");

export const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80, "Use fewer than 80 characters."),
  phone: phoneSchema,
  address: z.string().trim().min(8, "Enter your house number, street and area.").max(300, "Use fewer than 300 characters."),
  city: z.string().trim().min(2, "Enter your city.").max(60, "Use fewer than 60 characters."),
  province: z.string("Choose your province or territory.").trim().min(2, "Choose your province or territory."),
  postcode: z
    .string()
    .trim()
    .regex(/^(\d{5})?$/, "A postcode has 5 digits."),
});

export const checkoutSchema = addressSchema.extend({
  email: z.union([z.literal(""), z.email("Enter a valid email address, or leave this empty.")]),
  notes: z.string().trim().max(300, "Use fewer than 300 characters."),
});

export type Address = z.infer<typeof addressSchema>;
export type CheckoutValues = z.infer<typeof checkoutSchema>;

export const PROVINCES = ["Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan", "Islamabad Capital Territory", "Gilgit-Baltistan", "Azad Jammu and Kashmir"];

export interface Order {
  ref: string;
  placedAt: string;
  customer: CheckoutValues;
  method: DeliveryMethod;
  lines: CartLine[];
  /** the order as the shop's server saved it (only when the shop is connected to its database) */
  server?: ServerOrder;
}

export const ORDER_STEPS = ["Order placed", "Packed", "On the way", "Delivered"] as const;

export const newOrderRef = () => `OS-${Date.now().toString(36).slice(-6).toUpperCase()}`;

/** Field errors keyed by name, or the parsed values. */
export function readForm<T>(schema: z.ZodType<T>, form: FormData): { values: T; errors?: never } | { values?: never; errors: Record<string, string> } {
  const raw = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
  const result = schema.safeParse(raw);
  if (result.success) return { values: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= plainMessage(issue);
  }
  return { errors };
}
