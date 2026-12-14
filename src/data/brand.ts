export const BRAND = {
  name: "Organic Spices",
  tagline: "Spices and everyday groceries",
  description: "Shop spices, dry fruits, daal, ghee and oils, rice and flour, tea and honey. Sealed packs, cash on delivery across Pakistan.",
  /** True until the catalogue, prices and policies are confirmed and orders reach the business. */
  preview: true,
  currency: "PKR",
  delivery: {
    standard: 200,
    express: 450,
    freeFrom: 3000,
  },
} as const;
