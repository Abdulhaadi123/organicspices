import { CATEGORIES, COLLECTIONS } from "./catalog";

/** The header row. Each item opens a panel, like on our Baddie store. */
export const HEADER_NAV = [
  { id: "shop", label: "Shop", href: "/shop" },
  { id: "whole", label: "Whole spices", href: "/category/whole" },
  { id: "ground", label: "Ground", href: "/category/ground" },
  { id: "blends", label: "Blends", href: "/category/blends" },
  { id: "collections", label: "Collections", href: "/collections" },
] as const;

/** Plain links beside the menus that open panels. */
export const PLAIN_NAV = [{ id: "journal", label: "Journal", href: "/journal" }] as const;

export type MegaId = (typeof HEADER_NAV)[number]["id"];

/** The full screen menu: every way into the store, with the product shown beside it. */
export const MENU_LINKS = [
  { label: "Shop all", href: "/shop", preview: "green-cardamom", line: "Every jar on the shelf, filtered your way." },
  { label: "Whole spices", href: "/category/whole", preview: "star-anise", line: "Seeds, pods, bark and leaves." },
  { label: "Ground spices", href: "/category/ground", preview: "turmeric-powder", line: "Ready for the pan." },
  { label: "Masala blends", href: "/category/blends", preview: "garam-masala", line: "Measured once, the same every time." },
  { label: "Gift sets", href: "/category/gifts", preview: "masala-box", line: "For a wedding, Eid or a new kitchen." },
  { label: "Collections", href: "/collections", preview: "chai-spice-set", line: "Grouped by what you are cooking." },
  { label: "Journal", href: "/journal", preview: "karahi-masala", line: "Recipes, and guides to buying and storing." },
  { label: "Spice guide", href: "/guide", preview: "cumin-seed", line: "What each spice tastes like and when to add it." },
  { label: "Offers", href: "/shop?offers=1", preview: "biryani-spice-set", line: "What is reduced right now." },
  { label: "About us", href: "/about", preview: "cinnamon-quills", line: "How the shop works." },
] as const;

export const QUICK_LINKS = [
  { label: "Track an order", href: "/track-order" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "My account", href: "/account" },
  { label: "Questions", href: "/faq" },
  { label: "Delivery", href: "/shipping" },
  { label: "Returns", href: "/returns" },
  { label: "Contact us", href: "/contact" },
];

export const FOOTER_NAV = [
  { title: "Shop", links: [{ label: "All products", href: "/shop" }, ...CATEGORIES.map((c) => ({ label: c.name, href: `/category/${c.id}` }))] },
  { title: "Collections", links: COLLECTIONS.map((c) => ({ label: c.name, href: `/collections/${c.slug}` })) },
  {
    title: "Help",
    links: [
      { label: "Track an order", href: "/track-order" },
      { label: "Delivery", href: "/shipping" },
      { label: "Returns", href: "/returns" },
      { label: "Questions", href: "/faq" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Journal", href: "/journal" },
      { label: "Spice guide", href: "/guide" },
      { label: "Bulk orders", href: "/wholesale" },
      { label: "Your account", href: "/account" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];
