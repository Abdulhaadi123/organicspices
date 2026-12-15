import { DEFAULT_SETTINGS, mergeSettings, type ShopSettings } from "./settings";

/**
 * The shop's name and delivery terms, read all over the site. It is a live object: when the shop's saved settings arrive
 * (see data/registry.ts) its fields are replaced in place, so every page and component sees the owner's values.
 */
export interface Brand {
  name: string;
  tagline: string;
  description: string;
  /** True until the catalogue, prices and policies are confirmed and orders reach the business. */
  preview: boolean;
  /** True when the shop has a database behind it: forms and orders are really sent and saved. */
  live: boolean;
  currency: "PKR";
  delivery: { standard: number; express: number; freeFrom: number };
  contact: { email: string; phone: string; whatsapp: string; address: string; hours: string };
  returnDays: number;
  lowStock: number;
  social: ShopSettings["social"];
  expressCities: string[];
  eta: { standard: string; express: string };
}

const fromSettings = (s: ShopSettings, live: boolean): Brand => ({
  name: s.name,
  tagline: s.tagline,
  description: s.description,
  preview: s.preview,
  live,
  currency: "PKR",
  delivery: { standard: s.standardFee, express: s.expressFee, freeFrom: s.freeFrom },
  contact: { email: s.email, phone: s.phone, whatsapp: s.whatsapp, address: s.address, hours: s.hours },
  returnDays: s.returnDays,
  lowStock: s.lowStock,
  social: s.social,
  expressCities: s.expressCities,
  eta: { standard: s.standardEta, express: s.expressEta },
});

export const BRAND: Brand = fromSettings(DEFAULT_SETTINGS, false);

/** Replace the contents of BRAND in place. */
export function applySettings(saved: Partial<ShopSettings> | null | undefined, live: boolean): ShopSettings {
  const merged = mergeSettings(saved);
  const next = fromSettings(merged, live);
  Object.assign(BRAND, next);
  BRAND.delivery = next.delivery;
  return merged;
}
