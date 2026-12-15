import { CATEGORIES, COLLECTIONS } from "./catalog";

/** The header row. Each item opens a panel, like on our Baddie store. */
export const HEADER_NAV = [
  { id: "shop", label: "Shop", href: "/shop" },
  { id: "spices", label: "Spices", href: "/category/whole" },
  { id: "dryfruits", label: "Dry fruits", href: "/category/dryfruits" },
  { id: "pulses", label: "Daal", href: "/category/pulses" },
  { id: "ghee", label: "Ghee and oils", href: "/category/ghee" },
  { id: "pantry", label: "Pantry", href: "/category/rice" },
] as const;

/** Plain links beside the menus that open panels. */
export const PLAIN_NAV = [
  { id: "collections", label: "Collections", href: "/collections" },
  { id: "journal", label: "Journal", href: "/journal" },
] as const;

export type MegaId = (typeof HEADER_NAV)[number]["id"];

/** The full screen menu: every way into the store, with the product shown beside it. */
export const MENU_LINKS = [
  { label: "Shop all", href: "/shop", preview: "almonds", line: "Every product, filtered your way." },
  { label: "Spices", href: "/category/whole", preview: "green-cardamom", line: "Whole spices, powders and masala blends." },
  { label: "Dry fruits and nuts", href: "/category/dryfruits", preview: "pistachios", line: "Almonds, dates, figs and more, by weight." },
  { label: "Daal and pulses", href: "/category/pulses", preview: "masoor-daal", line: "Lentils, beans and chickpeas." },
  { label: "Ghee and oils", href: "/category/ghee", preview: "desi-ghee", line: "For the tadka, the pan and the table." },
  { label: "Rice and flour", href: "/category/rice", preview: "basmati-rice", line: "Basmati, atta, besan and sooji." },
  { label: "Tea, sugar and honey", href: "/category/tea", preview: "black-tea", line: "Chai patti, jaggery and honey." },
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

/** Built when asked, not when the file loads, because the shelves and collections can change. */
export const footerNav = () => [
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
