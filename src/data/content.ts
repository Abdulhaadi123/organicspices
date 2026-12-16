/**
 * The wording of the shop that the owner can change in /admin under "Pages and text".
 * Each page has built-in text (below). A saved version replaces the built-in one for that page only, and "Reset" in the
 * admin brings the built-in text back, so there is always something to show.
 *
 * Long text uses a small markup: a line starting with "## " is a heading, a line starting with "- " is a list item,
 * a blank line starts a new paragraph, **bold** and [link text](/page) work inside a line. Words in double braces,
 * like {{freeFrom}}, are filled in from the shop's settings.
 */
export interface Pair {
  title: string;
  text: string;
}

export interface FaqGroup {
  title: string;
  items: { q: string; a: string }[];
}

export interface PageText {
  intro: string;
  body: string;
}

export interface ContentMap {
  home: { heroTitle: string; heroText: string; trust: Pair[] };
  about: { title: string; intro: string; steps: Pair[]; principles: Pair[] };
  faq: { groups: FaqGroup[] };
  shipping: PageText;
  returns: PageText;
  privacy: PageText;
  terms: PageText;
  footer: { about: string; note: string };
}

export type ContentKey = keyof ContentMap;

export const CONTENT_KEYS = ["home", "about", "faq", "shipping", "returns", "privacy", "terms", "footer"] as const satisfies readonly ContentKey[];

export const CONTENT_LABEL: Record<ContentKey, { name: string; where: string }> = {
  home: { name: "Home page", where: "The big headline, the line under it and the four points below it." },
  about: { name: "About us", where: "The About us page." },
  faq: { name: "Questions", where: "The questions and answers page, and the questions shown on the home page." },
  shipping: { name: "Delivery", where: "The delivery page." },
  returns: { name: "Returns", where: "The returns page." },
  privacy: { name: "Privacy", where: "The privacy page." },
  terms: { name: "Terms", where: "The terms page." },
  footer: { name: "Footer", where: "The text at the bottom of every page." },
};

export const DEFAULT_CONTENT: ContentMap = {
  home: {
    heroTitle: "Groceries for everyday cooking",
    heroText: "Spices, daal, ghee, dry fruits and rice, in one order. Start with our filled masala box, the seven spices most dishes need. Or shop by shelf.",
    trust: [
      { title: "Cash on delivery", text: "Pay when your parcel arrives" },
      { title: "Free delivery", text: "On orders of {{freeFrom}} or more" },
      { title: "Sealed packs", text: "Glass jars, kraft bags and bottles" },
      { title: "{{returnDays}} day returns", text: "On unopened packs" },
    ],
  },
  about: {
    title: "A grocery shelf you can order online",
    intro: "{{name}} brings together the spices, daal, dry fruits, ghee, rice and flour used in home cooking, sold in sizes that suit a household and presented clearly: what is inside, how to use it and how to keep it.",
    steps: [
      { title: "Choose your shelf", text: "Spices, dry fruits, daal, ghee and oils, rice and flour, tea and honey. Each product page lists what is inside and how to use it." },
      { title: "Packed to keep", text: "Glass jars with a sealing lid for spices, nuts and daal, kraft bags for rice and flour, and glass bottles for oil." },
      { title: "Pay on delivery", text: "Order online without a card. Pay the rider in cash once the parcel is in your hands." },
    ],
    principles: [
      { title: "Say what is inside", text: "Every product page lists the ingredients, the heat level and how the spice is normally used." },
      { title: "Sell sizes that get used", text: "Spices from 50 g so they are finished while the aroma is strong, and staples up to the family bag." },
      { title: "Explain, not only sell", text: "The journal and the spice guide cover how to choose, store and cook with what you buy." },
      { title: "Keep buying simple", text: "Cash on delivery, clear delivery charges and free delivery above a set amount." },
    ],
  },
  faq: {
    groups: [
      {
        title: "Ordering and payment",
        items: [
          { q: "Do I need an account to order?", a: "No. You can check out as a guest. An account only saves your addresses and order history." },
          { q: "How do I pay?", a: "In cash when the parcel arrives. Card payment is not yet available." },
          { q: "Can I change or cancel an order?", a: "Yes, until it has been dispatched. Contact us with your order number." },
          { q: "Can I buy in bulk for a restaurant or an event?", a: "Yes. Send us your list on the bulk orders page and we will reply with prices and delivery details." },
        ],
      },
      {
        title: "Delivery",
        items: [
          { q: "How long does delivery take?", a: "Standard delivery takes {{standardEta}}. Express takes {{expressEta}}." },
          { q: "How do I follow my order?", a: "Use the track order page with your order number and the mobile number on the order." },
        ],
      },
      {
        title: "Groceries and storage",
        items: [
          { q: "What do you sell?", a: "Spices and masala blends, dry fruits and nuts, daal and pulses, ghee and oils, rice and flour, and tea, sugar and honey." },
          { q: "How are the products packed?", a: "Spices, nuts, daal and honey come in sealed glass jars. Rice and flour come in kraft paper bags, and oils in glass bottles." },
          { q: "How should I store daal, rice and flour?", a: "Keep them in a closed container in a cool, dry cupboard, away from damp. Roll the bag shut, or move the contents to a tin once it is opened." },
          { q: "Should I buy whole or ground?", a: "Whole spices keep their flavour longer and can be ground as needed. Ground spices save time for everyday cooking." },
          { q: "How long do spices last?", a: "About 12 months for whole spices and 6 months for ground spices, kept sealed and away from heat and light." },
          { q: "Are the jars reusable?", a: "Yes. Wash and dry the jar fully before refilling it." },
          { q: "How long does ghee keep?", a: "Kept closed and scooped with a clean, dry spoon, ghee stays good for months in a cool cupboard. Check the date on the pack." },
          { q: "What do the heat levels mean?", a: "Each product page shows a heat level from no heat to hot. Kashmiri chilli, for example, is mild and gives colour, while red chilli powder is hot." },
          { q: "Which spices do I need to start cooking?", a: "Turmeric, red chilli powder, ground coriander and cumin cover most everyday curries. The filled masala box holds these and more in one place." },
        ],
      },
    ],
  },
  shipping: {
    intro: "We deliver across Pakistan. Payment is in cash when the parcel arrives.",
    body: [
      "## Charges and times",
      "- Standard delivery: {{standard}}, {{standardEta}}.",
      "- Standard delivery is free on orders of {{freeFrom}} or more.",
      "- Express delivery: {{express}}, {{expressEta}}.",
      "",
      "## Before dispatch",
      "We call or message the mobile number on the order to confirm it. An order that cannot be confirmed is held for two days and then cancelled.",
      "",
      "## On arrival",
      "Check that the parcel is sealed before you pay. If a jar or bottle is broken, a bag is torn or an item is missing, tell us within 48 hours with a photograph and we will replace it.",
    ].join("\n"),
  },
  returns: {
    intro: "If something is wrong with your order, we will replace it or refund you.",
    body: [
      "## What can be returned",
      "- Unopened packs and sets, within {{returnDays}} days of delivery.",
      "- Damaged, leaking or incorrect items, reported within 48 hours of delivery.",
      "",
      "Everything we sell is food, so we cannot take back a jar, bag or bottle once its seal is broken unless there is a fault with it.",
      "",
      "## How to return an item",
      "Send us your order number and a photograph through the [contact page](/contact). We will reply with instructions for collection or drop off.",
      "",
      "## Refunds",
      "Refunds for cash on delivery orders are paid by bank transfer or mobile wallet within 7 working days of the item reaching us.",
    ].join("\n"),
  },
  privacy: {
    intro: "We ask only for what is needed to deliver your order and to answer you.",
    body: [
      "## Information we collect",
      "- Your name, mobile number and delivery address, to deliver an order.",
      "- Your email address, if you give it, for receipts and for the newsletter if you subscribe.",
      "- What you ordered, to handle returns and show your order history.",
      "",
      "## How it is used",
      "Your details are shared with the delivery company that brings your parcel. They are not sold or rented to anyone.",
      "",
      "## On your device",
      "Your bag, wishlist and recently viewed products are stored in your browser so they are still there when you come back. Clearing your browser data removes them.",
      "",
      "## Your choices",
      "You can ask for a copy of your information or ask us to delete it by using the [contact page](/contact).",
    ].join("\n"),
  },
  terms: {
    intro: "These terms apply when you place an order with us.",
    body: [
      "## Orders",
      "An order is accepted once we confirm it by phone or message. We may decline an order if an item is out of stock or the delivery address cannot be served.",
      "",
      "## Prices",
      "Prices are in Pakistani rupees. The price shown at checkout is the price you pay, including any delivery charge listed there.",
      "",
      "## Products",
      "Spices are natural products. Colour, size and aroma can differ a little between batches. Product pictures are computer renderings and show the packaging and contents for guidance.",
      "",
      "## Allergies",
      "Read the ingredient list before using a blend. Contact us if you need to know more about how a product is handled.",
    ].join("\n"),
  },
  footer: {
    about: "",
    note: "Cash on delivery. Prices in Pakistani rupees.",
  },
};

/** The live text: the built-in text with the owner's saved pages laid over it. Filled in place, like the catalogue. */
export const CONTENT: ContentMap = structuredClone(DEFAULT_CONTENT);

/** Replace the saved pages. Pages not in `saved` go back to the built-in text. */
export function applyContent(saved: Partial<Record<ContentKey, unknown>> | null | undefined): void {
  const next = structuredClone(DEFAULT_CONTENT) as Record<ContentKey, unknown>;
  for (const key of CONTENT_KEYS) {
    const value = saved?.[key];
    if (value && typeof value === "object") next[key] = value;
  }
  Object.assign(CONTENT, next);
}

/* ------------------------------------------------------------ checking saved text */

const isText = (v: unknown, max = 8000): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const isPair = (v: unknown): v is Pair => !!v && typeof v === "object" && isText((v as Pair).title, 160) && isText((v as Pair).text, 1200);
const pairs = (v: unknown, min: number, max: number): v is Pair[] => Array.isArray(v) && v.length >= min && v.length <= max && v.every(isPair);
const isPage = (v: unknown): v is PageText => !!v && typeof v === "object" && isText((v as PageText).intro, 400) && isText((v as PageText).body, 20000);

/** True when `value` is a complete, well-formed page of this kind. Used by the admin before saving. */
export function validContent(key: ContentKey, value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  switch (key) {
    case "home":
      return isText(v.heroTitle, 120) && isText(v.heroText, 600) && pairs(v.trust, 4, 4);
    case "about":
      return isText(v.title, 160) && isText(v.intro, 800) && pairs(v.steps, 3, 3) && pairs(v.principles, 4, 4);
    case "faq":
      return (
        Array.isArray(v.groups) &&
        v.groups.length >= 1 &&
        v.groups.length <= 12 &&
        v.groups.every((g: unknown) => {
          const group = g as FaqGroup;
          return isText(group?.title, 120) && Array.isArray(group.items) && group.items.length <= 40 && group.items.every((i) => isText(i?.q, 240) && isText(i?.a, 1500));
        })
      );
    case "footer":
      return isText(v.about, 400) && isText(v.note, 200);
    default:
      return isPage(v);
  }
}

/** The tokens a page may use, and what they mean, for the admin's help line. */
export const TOKENS = ["name", "standard", "express", "freeFrom", "standardEta", "expressEta", "returnDays", "email", "phone"] as const;
