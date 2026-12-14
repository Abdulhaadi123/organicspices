/** Categories and collections: the two ways of browsing the shelf. */
import { PRODUCTS, pickProducts, type CategoryId } from "./products";

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  intro: string;
  image: string;
  wash: string;
}

export const CATEGORIES: Category[] = [
  { id: "whole", name: "Whole spices", short: "Seeds, pods, bark and leaves", intro: "Whole spices hold their aroma longer than ground ones. Toast, crush or grind them as you cook.", image: "/categories/whole.webp", wash: "#e2e5cf" },
  { id: "ground", name: "Ground spices", short: "Ready to use powders", intro: "The powders behind everyday cooking. Buy smaller jars and use them while the colour and aroma are strong.", image: "/categories/ground.webp", wash: "#f5e3b5" },
  { id: "blends", name: "Masala blends", short: "Balanced mixes", intro: "Blends mixed in set proportions, so a dish tastes the same every time you make it.", image: "/categories/blends.webp", wash: "#ebd8c8" },
  { id: "gifts", name: "Gift sets", short: "Boxes and jar sets", intro: "Matching jars and a filled masala box, for weddings, Eid and new homes.", image: "/categories/gifts.webp", wash: "#e3e0da" },
];

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id);

export const inCategory = (id: CategoryId) => PRODUCTS.filter((p) => p.category === id);

export interface Collection {
  slug: string;
  name: string;
  summary: string;
  intro: string;
  products: string[];
  image: string;
  wash: string;
}

export const COLLECTIONS: Collection[] = [
  {
    slug: "biryani-and-pulao",
    name: "Biryani and pulao",
    summary: "Whole spices for fragrant rice",
    intro: "The whole spices that perfume the oil and stock before the rice goes in, with a finishing masala for the layers.",
    products: ["biryani-spice-set", "green-cardamom", "cloves", "cinnamon-quills", "bay-leaf", "star-anise", "black-pepper", "garam-masala"],
    image: "/products/biryani-spice-set.webp",
    wash: "#e4e3cf",
  },
  {
    slug: "chai",
    name: "For chai",
    summary: "Cardamom, cinnamon and chai masala",
    intro: "Add one spice for a clear single note, or use the blend when you want the same cup every day.",
    products: ["chai-spice-set", "chai-masala", "green-cardamom", "cinnamon-quills", "cloves", "fennel-seed"],
    image: "/products/chai-spice-set.webp",
    wash: "#efdec8",
  },
  {
    slug: "everyday-cooking",
    name: "Everyday cooking",
    summary: "The jars you reach for daily",
    intro: "The powders and seeds that start most home curries, daals and vegetable dishes.",
    products: ["masala-box", "turmeric-powder", "red-chilli-powder", "coriander-powder", "cumin-seed", "cumin-powder", "garam-masala"],
    image: "/products/masala-box.webp",
    wash: "#e3e0da",
  },
  {
    slug: "tadka",
    name: "Tadka and tempering",
    summary: "Spices that bloom in hot oil",
    intro: "Heat the oil, add the spice and pour it over the dish. These are the ones that reward it most.",
    products: ["cumin-seed", "whole-red-chilli", "coriander-seed", "black-pepper", "bay-leaf"],
    image: "/products/whole-red-chilli-bowl.webp",
    wash: "#f1d6d0",
  },
  {
    slug: "grill-and-tikka",
    name: "Grill and tikka",
    summary: "Marinades and finishing sprinkles",
    intro: "Spices for the marinade, the char and the squeeze of lemon at the end.",
    products: ["grill-spice-set", "tikka-masala", "kashmiri-chilli-powder", "chaat-masala", "black-pepper-powder", "red-chilli-powder"],
    image: "/products/tikka-masala.webp",
    wash: "#f1d3c8",
  },
  {
    slug: "karahi-and-curries",
    name: "Karahi and curries",
    summary: "Blends and powders for gravies",
    intro: "Everything for a tomato and onion gravy: a karahi blend, chilli for colour and heat, and the powders that give it body.",
    products: ["karahi-masala", "everyday-powder-set", "kashmiri-chilli-powder", "red-chilli-powder", "coriander-powder", "turmeric-powder", "cumin-powder", "garam-masala"],
    image: "/products/karahi-masala.webp",
    wash: "#f0d6c8",
  },
  {
    slug: "chaat-and-snacks",
    name: "Chaat and snacks",
    summary: "Sour, salty and sharp",
    intro: "Sprinkles and sour powders for fruit, fries, chickpeas and fried snacks.",
    products: ["chaat-masala", "amchur-powder", "black-pepper-powder", "cumin-powder", "red-chilli-powder", "cumin-seed"],
    image: "/products/chaat-masala.webp",
    wash: "#efe0c6",
  },
  {
    slug: "nihari-and-slow-cooking",
    name: "Nihari and slow cooking",
    summary: "Warm blends for long, slow pots",
    intro: "Spices for stews that cook for hours: a nihari blend, ginger, fennel and the sweet whole spices that go in at the start.",
    products: ["nihari-masala", "ginger-powder", "fennel-seed", "black-pepper", "cloves", "cinnamon-quills", "bay-leaf", "garam-masala"],
    image: "/products/nihari-masala.webp",
    wash: "#e9d6c3",
  },
];

export const getCollection = (slug: string) => COLLECTIONS.find((c) => c.slug === slug);

export const collectionProducts = (c: Collection) => pickProducts(c.products);
