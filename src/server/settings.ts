import "server-only";
import * as z from "zod";
import { mergeSettings, type ShopSettings } from "@/data/settings";
import { db, valueOf } from "./db";
import { revalidateShop } from "./shop";

const money = z.number("Enter an amount in rupees.").int("Use whole rupees, without decimals.").min(0, "This cannot be below 0.").max(1_000_000, "That amount is too large.");
const text = (max: number) => z.string().trim().max(max);
const social = text(200).refine((v) => v === "" || /^https:\/\/[^\s]+\.[^\s]+$/i.test(v), "Paste the full address of the page, starting with https://");

export const settingsSchema = z.object({
  name: text(60).min(2, "Enter the shop's name."),
  tagline: text(100),
  description: text(300),
  email: z.string().trim().toLowerCase().max(160).refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address."),
  phone: text(40),
  whatsapp: z.string().trim().regex(/^[1-9]\d{9,14}$/, "Digits only, with the country code and no leading zero (for example 923001234567).").or(z.literal("")),
  address: text(200),
  hours: text(100),
  preview: z.boolean(),
  standardFee: money,
  expressFee: money,
  freeFrom: money,
  standardEta: text(80).min(2),
  expressEta: text(80).min(2),
  expressCities: z.array(text(60).min(2)).max(60),
  returnDays: z.number("Enter a number of days.").int("Use whole days.").min(0, "This cannot be below 0.").max(90, "Use 90 days or fewer."),
  lowStock: z.number("Enter a number.").int("Use a whole number.").min(0, "This cannot be below 0.").max(1000, "Use 1,000 or fewer."),
  social: z.object({ instagram: social, facebook: social, tiktok: social, youtube: social }),
});
export const settingsPatchSchema = settingsSchema.partial().refine((v) => Object.keys(v).length > 0, "Nothing to change.");

export async function getSavedSettings(): Promise<ShopSettings> {
  return mergeSettings(valueOf<Partial<ShopSettings>>(await db().collection("settings").doc("store").get()));
}

/** Change some settings and keep the rest as they are. */
export async function saveSettings(change: Partial<ShopSettings>): Promise<ShopSettings> {
  const next = mergeSettings({ ...(await getSavedSettings()), ...change });
  await db().collection("settings").doc("store").set(next as unknown as Record<string, unknown>);
  revalidateShop();
  return next;
}
