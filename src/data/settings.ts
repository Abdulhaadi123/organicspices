/**
 * The shop's settings: the name, contact details and delivery charges the owner can change in /admin.
 * These are the built-in values. Anything saved in the admin is laid on top of them, so a missing value is never blank.
 */
export interface ShopSettings {
  name: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  /** digits only, with the country code, for the "message us" link (92300...) */
  whatsapp: string;
  address: string;
  hours: string;
  /** shows the "prices are examples" wording and keeps search engines out until the owner switches it off */
  preview: boolean;
  standardFee: number;
  expressFee: number;
  /** standard delivery is free from this order value (0 switches the offer off) */
  freeFrom: number;
  standardEta: string;
  expressEta: string;
  /** cities where express delivery is offered; empty means everywhere */
  expressCities: string[];
  returnDays: number;
  /** "only N left" shows when the stock of a size is at or below this */
  lowStock: number;
  social: { instagram: string; facebook: string; tiktok: string; youtube: string };
}

export const DEFAULT_SETTINGS: ShopSettings = {
  name: "Organic Spices",
  tagline: "Spices and everyday groceries",
  description: "Shop spices, dry fruits, daal, ghee and oils, rice and flour, tea and honey. Sealed packs, cash on delivery across Pakistan.",
  email: "",
  phone: "",
  whatsapp: "",
  address: "",
  hours: "",
  preview: false,
  standardFee: 200,
  expressFee: 450,
  freeFrom: 3000,
  standardEta: "3 to 5 working days",
  expressEta: "1 to 2 working days in major cities",
  expressCities: [],
  returnDays: 7,
  lowStock: 5,
  social: { instagram: "", facebook: "", tiktok: "", youtube: "" },
};

/** Saved values over the defaults, ignoring anything of the wrong kind. */
export function mergeSettings(saved: Partial<ShopSettings> | null | undefined): ShopSettings {
  const d = DEFAULT_SETTINGS;
  const s = (saved ?? {}) as Partial<ShopSettings>;
  const str = (v: unknown, fallback: string) => (typeof v === "string" ? v : fallback);
  const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.round(v) : fallback);
  return {
    name: str(s.name, d.name).trim() || d.name,
    tagline: str(s.tagline, d.tagline),
    description: str(s.description, d.description),
    email: str(s.email, d.email),
    phone: str(s.phone, d.phone),
    whatsapp: str(s.whatsapp, d.whatsapp),
    address: str(s.address, d.address),
    hours: str(s.hours, d.hours),
    preview: typeof s.preview === "boolean" ? s.preview : d.preview,
    standardFee: num(s.standardFee, d.standardFee),
    expressFee: num(s.expressFee, d.expressFee),
    freeFrom: num(s.freeFrom, d.freeFrom),
    standardEta: str(s.standardEta, d.standardEta),
    expressEta: str(s.expressEta, d.expressEta),
    expressCities: Array.isArray(s.expressCities) ? s.expressCities.filter((c): c is string => typeof c === "string" && !!c.trim()).map((c) => c.trim()) : d.expressCities,
    returnDays: num(s.returnDays, d.returnDays),
    lowStock: num(s.lowStock, d.lowStock),
    social: { ...d.social, ...(typeof s.social === "object" && s.social ? Object.fromEntries(Object.entries(s.social).filter(([, v]) => typeof v === "string")) : {}) },
  };
}
