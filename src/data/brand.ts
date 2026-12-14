export const BRAND = {
  name: "Organic Spices",
  tagline: "Whole spices, ground spices and blends",
  description: "Shop whole spices, ground spices, masala blends and gift sets in sealed glass jars. Cash on delivery across Pakistan.",
  /** True until the catalogue, prices and policies are confirmed and orders reach the business. */
  preview: true,
  currency: "PKR",
  delivery: {
    standard: 200,
    express: 450,
    freeFrom: 3000,
  },
} as const;
