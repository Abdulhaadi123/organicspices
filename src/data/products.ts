/**
 * The catalogue. Names, prices and descriptions are sample content to be confirmed by the business before launch.
 * Pictures are rendered from the scripts in /render.
 */

import { GROCERY, SHELF_WASH } from "./grocery";

/** A shelf's id. The built-in ones are whole, ground, blends, dryfruits, pulses, ghee, rice, tea and gifts; the owner can add more. */
export type CategoryId = string;
/** A size's id, like 100g or 1l. The owner can add sizes of their own. */
export type SizeId = string;

export interface Variant {
  id: SizeId;
  label: string;
  price: number;
  /** a higher earlier price, shown struck through */
  compareAt?: number;
  /** how many are on the shelf; missing means the shop does not count this size */
  stock?: number;
}

export interface Picture {
  src: string;
  alt: string;
}

export interface Product {
  slug: string;
  name: string;
  /** the name used in Urdu-speaking kitchens */
  local?: string;
  category: CategoryId;
  summary: string;
  description: string[];
  usage: string[];
  pairsWith: string[];
  ingredients: string;
  variants: Variant[];
  /** what a set contains */
  contents?: string[];
  heat?: 0 | 1 | 2 | 3;
  isNew?: boolean;
  /** how it is sold, when not in a glass jar */
  pack?: "pouch" | "bottle";
  images: Picture[];
  /** the soft colour of the card this product stands on */
  wash: string;
  /** false hides it from the shop (the admin still lists it) */
  published?: boolean;
  sku?: string;
  /** the average of the approved reviews, kept up to date by the server */
  rating?: { avg: number; count: number };
  createdAt?: string;
  updatedAt?: string;
}

const weights = (small: number, medium: number, large: number, was?: number): Variant[] => [
  { id: "50g", label: "50 g", price: small },
  { id: "100g", label: "100 g", price: medium, compareAt: was },
  { id: "250g", label: "250 g", price: large },
];

/** Extra views that have been photographed, by product. Add a slug here when its bowl or close view is rendered. */
const VIEWS: Record<string, ("bowl" | "close")[]> = {
  "amchur-powder": ["bowl", "close"],
  "bay-leaf": ["bowl", "close"],
  "biryani-masala": ["bowl", "close"],
  "black-pepper": ["bowl", "close"],
  "black-pepper-powder": ["bowl", "close"],
  "chaat-masala": ["bowl", "close"],
  "chai-masala": ["bowl", "close"],
  "cinnamon-powder": ["bowl", "close"],
  "cinnamon-quills": ["bowl", "close"],
  cloves: ["bowl", "close"],
  "coriander-powder": ["bowl", "close"],
  "coriander-seed": ["bowl", "close"],
  "cumin-powder": ["bowl", "close"],
  "cumin-seed": ["bowl", "close"],
  "fennel-seed": ["bowl", "close"],
  "garam-masala": ["bowl", "close"],
  "ginger-powder": ["bowl", "close"],
  "green-cardamom": ["bowl", "close"],
  "karahi-masala": ["bowl", "close"],
  "kashmiri-chilli-powder": ["bowl", "close"],
  "nihari-masala": ["bowl", "close"],
  "red-chilli-powder": ["bowl", "close"],
  "star-anise": ["bowl", "close"],
  "tikka-masala": ["bowl", "close"],
  "turmeric-powder": ["bowl", "close"],
  "whole-red-chilli": ["bowl", "close"],
};

const jarImages = (slug: string, name: string): Picture[] => [
  { src: `/products/${slug}.webp`, alt: `${name} in a glass jar with a brass lid` },
  ...(VIEWS[slug] ?? []).map((view): Picture => (view === "bowl" ? { src: `/products/${slug}-bowl.webp`, alt: `${name} in a brass bowl` } : { src: `/products/${slug}-close.webp`, alt: `Close view of ${name.toLowerCase()}` })),
];

type Single = Omit<Product, "images" | "wash">;
const single = (p: Single) => ({ ...p, images: jarImages(p.slug, p.name) });

type Unwashed = Omit<Product, "wash">;

const SINGLES: Unwashed[] = [
  single({
    slug: "black-pepper",
    name: "Black Peppercorns",
    local: "Kali Mirch",
    category: "whole",
    heat: 2,
    summary: "Sharp heat and a woody aroma",
    description: [
      "Whole black peppercorns with a firm, wrinkled skin. Their heat builds slowly and their aroma is strongest in the minute after grinding.",
      "Keep a mill filled at the table and add whole corns to stocks, rice and braises.",
    ],
    usage: ["Crack over eggs, grilled meat and salads", "Add whole to pulao and yakhni", "Coarsely grind into a rub for steaks and kebabs"],
    pairsWith: ["cloves", "cinnamon-quills", "cumin-seed"],
    ingredients: "Black peppercorns",
    variants: weights(240, 450, 1050),
  }),
  single({
    slug: "green-cardamom",
    name: "Green Cardamom",
    local: "Sabz Elaichi",
    category: "whole",
    heat: 0,
    summary: "Sweet, cool and floral",
    description: [
      "Whole green pods with the seeds sealed inside until you open them. The flavour is sweet and cooling, with a clear floral note.",
      "Lightly crush each pod before adding it so the seeds can release their oil.",
    ],
    usage: ["Crush into chai", "Temper in ghee before adding rice", "Grind the seeds for kheer, sheer khurma and halwa"],
    pairsWith: ["cinnamon-quills", "cloves", "chai-masala"],
    ingredients: "Green cardamom pods",
    variants: weights(780, 1500, 3600),
  }),
  single({
    slug: "cumin-seed",
    name: "Cumin Seed",
    local: "Zeera",
    category: "whole",
    heat: 0,
    summary: "Warm, earthy and nutty when toasted",
    description: [
      "Slender ridged seeds used at the start of countless dishes. Raw cumin is earthy; a few seconds in hot oil turns it nutty and rich.",
      "Add it first, wait until the seeds darken a shade, then continue with onions.",
    ],
    usage: ["Tadka for daal", "Zeera rice", "Dry roast and grind for raita and chaat"],
    pairsWith: ["coriander-seed", "black-pepper", "turmeric-powder"],
    ingredients: "Cumin seed",
    variants: weights(160, 280, 650),
  }),
  single({
    slug: "cloves",
    name: "Cloves",
    local: "Laung",
    category: "whole",
    heat: 1,
    summary: "Deep, sweet and intense",
    description: [
      "Dried flower buds with a strong, sweet aroma and a slightly numbing bite. A few are enough to flavour a whole pot.",
      "Use them whole in slow cooking and remove them before serving if you prefer.",
    ],
    usage: ["Biryani and pulao", "Slow cooked meat and nihari", "Spiced tea and kahwa"],
    pairsWith: ["cinnamon-quills", "green-cardamom", "bay-leaf"],
    ingredients: "Cloves",
    variants: weights(320, 600, 1400),
  }),
  single({
    slug: "coriander-seed",
    name: "Coriander Seed",
    local: "Sabut Dhania",
    category: "whole",
    heat: 0,
    summary: "Citrus and gentle sweetness",
    description: [
      "Round seeds with a mild, citrus-like flavour. Coarsely crushed, they give karahi and fried food a bright crunch.",
      "Toast briefly before grinding for a fuller aroma.",
    ],
    usage: ["Crush into karahi and chapli kebab", "Pickling and brines", "Grind fresh for curry bases"],
    pairsWith: ["cumin-seed", "whole-red-chilli", "fennel-seed"],
    ingredients: "Coriander seed",
    variants: weights(90, 150, 340),
  }),
  single({
    slug: "cinnamon-quills",
    name: "Cinnamon Quills",
    local: "Dar Chini",
    category: "whole",
    heat: 0,
    summary: "Sweet warmth for savoury and sweet dishes",
    description: [
      "Rolled strips of dried bark. They soften in liquid and give a steady, sweet warmth over a long cooking time.",
      "Break a quill to the size your pot needs.",
    ],
    usage: ["Whole spice base for rice and korma", "Chai and kahwa", "Poached fruit and desserts"],
    pairsWith: ["green-cardamom", "cloves", "star-anise"],
    ingredients: "Cinnamon bark",
    variants: weights(140, 250, 580),
  }),
  single({
    slug: "star-anise",
    name: "Star Anise",
    local: "Badiyan",
    category: "whole",
    heat: 0,
    summary: "Liquorice sweetness for stocks and rice",
    description: [
      "Eight pointed seed pods with a sweet, liquorice-like flavour that carries well through broth.",
      "One star flavours about four servings, so start small.",
    ],
    usage: ["Yakhni and biryani masala", "Meat broths and soups", "Spiced syrups"],
    pairsWith: ["cinnamon-quills", "fennel-seed", "bay-leaf"],
    ingredients: "Star anise",
    variants: weights(240, 440, 1000),
  }),
  single({
    slug: "fennel-seed",
    name: "Fennel Seed",
    local: "Saunf",
    category: "whole",
    heat: 0,
    summary: "Fresh and mildly sweet",
    description: [
      "Pale green seeds with a clean, sweet flavour. Eaten plain after a meal or cooked into savoury dishes.",
      "Toasting deepens the sweetness; keep the heat low so they stay green.",
    ],
    usage: ["Serve after meals", "Pickles and achaar masala", "Fish marinades and breads"],
    pairsWith: ["coriander-seed", "cumin-seed", "star-anise"],
    ingredients: "Fennel seed",
    variants: weights(95, 160, 360),
  }),
  single({
    slug: "whole-red-chilli",
    name: "Whole Red Chillies",
    local: "Sabut Lal Mirch",
    category: "whole",
    heat: 3,
    summary: "Bright heat for tempering and pastes",
    description: [
      "Sun dried red chillies with glossy, wrinkled skin. Frying them whole flavours the oil; soaking and grinding them makes a vivid paste.",
      "Remove the seeds for a milder result.",
    ],
    usage: ["Tadka for daal and kadhi", "Soak and blend into marinades", "Crush into flakes"],
    pairsWith: ["cumin-seed", "coriander-seed", "black-pepper"],
    ingredients: "Dried red chillies",
    variants: weights(130, 230, 540),
    isNew: true,
  }),
  single({
    slug: "bay-leaf",
    name: "Bay Leaves",
    local: "Tez Patta",
    category: "whole",
    heat: 0,
    summary: "Herbal depth for slow cooking",
    description: [
      "Whole dried leaves that add a subtle herbal depth to rice, broth and meat.",
      "Add early in cooking and lift out before serving.",
    ],
    usage: ["Rice and pulao", "Stocks and slow cooked curries", "Marinades"],
    pairsWith: ["cloves", "cinnamon-quills", "black-pepper"],
    ingredients: "Bay leaves",
    variants: weights(80, 140, 320),
    isNew: true,
  }),
  single({
    slug: "turmeric-powder",
    name: "Ground Turmeric",
    local: "Haldi",
    category: "ground",
    heat: 0,
    summary: "Golden colour and earthy flavour",
    description: [
      "Finely ground turmeric with a deep golden colour and a mild, earthy taste.",
      "A small amount colours a whole pot. Add it to hot oil for a few seconds to open up the flavour.",
    ],
    usage: ["Curry and daal base", "Rice and vegetables", "Haldi doodh"],
    pairsWith: ["cumin-powder", "coriander-powder", "red-chilli-powder"],
    ingredients: "Turmeric",
    variants: weights(100, 180, 420),
  }),
  single({
    slug: "red-chilli-powder",
    name: "Red Chilli Powder",
    local: "Lal Mirch",
    category: "ground",
    heat: 3,
    summary: "Strong heat and rich colour",
    description: [
      "Ground red chillies with a bold colour and direct heat.",
      "Fry briefly over medium heat. Chilli powder burns quickly and turns bitter if the oil is too hot.",
    ],
    usage: ["Curry and karahi", "Marinades and tandoori mixes", "Chaat and fruit seasoning"],
    pairsWith: ["turmeric-powder", "coriander-powder", "garam-masala"],
    ingredients: "Red chillies",
    variants: weights(120, 220, 520, 260),
  }),
  single({
    slug: "coriander-powder",
    name: "Ground Coriander",
    local: "Pisa Dhania",
    category: "ground",
    heat: 0,
    summary: "Mellow body for everyday curries",
    description: [
      "Ground coriander seed that thickens gravies slightly and rounds out sharper spices.",
      "Add it with the tomatoes so it cooks through without scorching.",
    ],
    usage: ["Everyday salan", "Kebab and kofta mixtures", "Vegetable dishes"],
    pairsWith: ["cumin-powder", "turmeric-powder", "red-chilli-powder"],
    ingredients: "Coriander seed",
    variants: weights(100, 170, 390),
    isNew: true,
  }),
  single({
    slug: "cumin-powder",
    name: "Ground Cumin",
    local: "Pisa Zeera",
    category: "ground",
    heat: 0,
    summary: "Toasty and savoury",
    description: [
      "Ground cumin with a warm, savoury flavour that works both in cooking and as a finishing seasoning.",
      "Sprinkle a pinch over yoghurt or chaat just before serving.",
    ],
    usage: ["Raita and lassi", "Chaat seasoning", "Curry bases and marinades"],
    pairsWith: ["coriander-powder", "red-chilli-powder", "turmeric-powder"],
    ingredients: "Cumin seed",
    variants: weights(170, 300, 700),
    isNew: true,
  }),
  single({
    slug: "garam-masala",
    name: "Garam Masala",
    category: "blends",
    heat: 2,
    summary: "A warming finishing blend",
    description: [
      "A balanced blend of warm spices, ground fine for finishing curries and seasoning meat.",
      "Add most of it near the end of cooking so the aroma stays bright.",
    ],
    usage: ["Finish curries and daal", "Season kebabs and samosa filling", "Add to biryani layers"],
    pairsWith: ["red-chilli-powder", "coriander-powder", "green-cardamom"],
    ingredients: "Coriander, cumin, black pepper, cinnamon, green cardamom, cloves",
    variants: weights(230, 420, 980, 480),
  }),
  single({
    slug: "chai-masala",
    name: "Chai Masala",
    category: "blends",
    heat: 1,
    summary: "Cardamom led spice blend for tea",
    description: [
      "A fragrant blend for milk tea, led by cardamom and cinnamon with a little ginger and black pepper.",
      "Simmer a quarter teaspoon per cup with the tea leaves, then add milk.",
    ],
    usage: ["Doodh patti and karak chai", "Spiced coffee", "Biscuits and cakes"],
    pairsWith: ["green-cardamom", "cinnamon-quills", "fennel-seed"],
    ingredients: "Green cardamom, cinnamon, ginger, black pepper, cloves",
    variants: weights(260, 480, 1120),
  }),
  single({
    slug: "kashmiri-chilli-powder",
    name: "Kashmiri Chilli Powder",
    local: "Kashmiri Mirch",
    category: "ground",
    heat: 1,
    summary: "Deep red colour with mild heat",
    description: [
      "A mild chilli ground fine for the deep red colour it gives to gravies and marinades, without the sharp heat of ordinary red chilli powder.",
      "Use it for colour first, then add a little hotter chilli powder if the dish needs it.",
    ],
    usage: ["Tikka and kebab marinades", "Red gravies and korma", "Tandoori style chicken"],
    pairsWith: ["red-chilli-powder", "tikka-masala", "turmeric-powder"],
    ingredients: "Dried Kashmiri red chillies",
    variants: weights(150, 260, 610),
    isNew: true,
  }),
  single({
    slug: "black-pepper-powder",
    name: "Ground Black Pepper",
    local: "Pisi Kali Mirch",
    category: "ground",
    heat: 2,
    summary: "Milled pepper for the pan and the table",
    description: [
      "Black peppercorns milled to a medium powder, with the sharp, woody heat that salt and lemon bring out.",
      "Add it near the end of cooking, or use it as a table seasoning for eggs, soups and salads.",
    ],
    usage: ["Eggs, soups and salads", "Meat marinades", "Yoghurt dips and raita"],
    pairsWith: ["black-pepper", "cumin-powder", "garam-masala"],
    ingredients: "Black peppercorns",
    variants: weights(190, 340, 800),
    isNew: true,
  }),
  single({
    slug: "ginger-powder",
    name: "Ground Ginger",
    local: "Sonth",
    category: "ground",
    heat: 1,
    summary: "Dried ginger with a warm, sharp taste",
    description: [
      "Dried ginger root ground to a fine powder. The taste is warmer and drier than fresh ginger, so it suits tea, baking and slow cooking.",
      "Stir it into the pot early so it blends with the other spices.",
    ],
    usage: ["Chai and kahwa", "Cakes and biscuits", "Meat and daal"],
    pairsWith: ["green-cardamom", "cinnamon-powder", "chai-masala"],
    ingredients: "Dried ginger",
    variants: weights(130, 230, 540),
    isNew: true,
  }),
  single({
    slug: "amchur-powder",
    name: "Dried Mango Powder",
    local: "Amchur",
    category: "ground",
    heat: 0,
    summary: "A sour, fruity powder with no added liquid",
    description: [
      "Raw mango, dried and ground. It adds sourness to dry dishes where lemon juice or tamarind would make things wet.",
      "Add a half teaspoon to vegetables near the end of cooking, or sprinkle it over snacks.",
    ],
    usage: ["Dry vegetable dishes", "Chaat and fruit salad", "Samosa and paratha fillings"],
    pairsWith: ["chaat-masala", "cumin-powder", "coriander-powder"],
    ingredients: "Dried raw mango",
    variants: weights(120, 210, 490),
    isNew: true,
  }),
  single({
    slug: "cinnamon-powder",
    name: "Ground Cinnamon",
    local: "Pisi Dar Chini",
    category: "ground",
    heat: 0,
    summary: "Sweet, woody powder for tea and baking",
    description: [
      "Cinnamon bark ground to a smooth powder that dissolves easily in milk, batters and sweet rice.",
      "Use a pinch at a time, since the flavour deepens as it sits in a hot liquid.",
    ],
    usage: ["Milk tea and coffee", "Cakes, cookies and porridge", "Kheer and zarda"],
    pairsWith: ["cinnamon-quills", "green-cardamom", "ginger-powder"],
    ingredients: "Cinnamon bark",
    variants: weights(140, 250, 590),
    isNew: true,
  }),
  single({
    slug: "chaat-masala",
    name: "Chaat Masala",
    local: "Tangy Spice Blend",
    category: "blends",
    heat: 2,
    summary: "Salty, sour and sharp, for fruit and snacks",
    description: [
      "A tangy blend of dried mango, black salt, cumin and pepper that is sprinkled over food at the table instead of being cooked in.",
      "Try it on cut fruit, roasted corn, chickpeas, fries and yoghurt.",
    ],
    usage: ["Fruit chaat and papri chaat", "Dahi bhalla and chickpea salad", "Fries, corn and roasted nuts"],
    pairsWith: ["amchur-powder", "cumin-powder", "black-pepper-powder"],
    ingredients: "Dried mango, black salt, cumin, coriander, black pepper, dried ginger, chilli",
    variants: weights(170, 300, 700),
    isNew: true,
  }),
  single({
    slug: "biryani-masala",
    name: "Biryani Masala",
    local: "Rice Spice Blend",
    category: "blends",
    heat: 2,
    summary: "A ground blend for meat and rice layers",
    description: [
      "A ground blend of the spices a biryani needs to season the meat and the rice layers. Use it together with whole spices in the oil for the full aroma.",
      "Mix it into the yoghurt marinade, then sprinkle a little between the layers.",
    ],
    usage: ["Chicken, mutton and beef biryani", "Pulao and yakhni", "Meat marinades"],
    pairsWith: ["biryani-spice-set", "green-cardamom", "garam-masala"],
    ingredients: "Coriander, red chilli, cumin, cinnamon, green cardamom, cloves, black pepper, mace, nutmeg",
    variants: weights(200, 360, 860),
    isNew: true,
  }),
  single({
    slug: "karahi-masala",
    name: "Karahi Masala",
    local: "Wok Spice Blend",
    category: "blends",
    heat: 2,
    summary: "For tomato based wok dishes",
    description: [
      "Balanced for karahi: coriander and cumin for body, chilli for heat, with dried ginger and a little fenugreek leaf at the end.",
      "Add it after the tomatoes have broken down, then cook until the oil separates.",
    ],
    usage: ["Chicken and mutton karahi", "Dry vegetable dishes", "Prawn masala"],
    pairsWith: ["kashmiri-chilli-powder", "coriander-powder", "black-pepper-powder"],
    ingredients: "Coriander, cumin, red chilli, black pepper, dried ginger, dried fenugreek leaf, cloves",
    variants: weights(190, 340, 800),
    isNew: true,
  }),
  single({
    slug: "tikka-masala",
    name: "Tikka Masala",
    local: "Grill Spice Blend",
    category: "blends",
    heat: 2,
    summary: "A marinade blend for the grill and the oven",
    description: [
      "A marinade blend for tikka, boti and seekh kebabs. Mix it with yoghurt, lemon juice and oil, and leave the meat to marinate for several hours.",
      "The same mix works on fish, paneer and vegetables.",
    ],
    usage: ["Chicken tikka and boti", "Seekh kebab mixtures", "Grilled fish, paneer and vegetables"],
    pairsWith: ["kashmiri-chilli-powder", "chaat-masala", "black-pepper-powder"],
    ingredients: "Coriander, cumin, Kashmiri chilli, red chilli, black pepper, dried mango, dried ginger, salt",
    variants: weights(210, 380, 890),
    isNew: true,
  }),
  single({
    slug: "nihari-masala",
    name: "Nihari Masala",
    local: "Slow Cook Blend",
    category: "blends",
    heat: 1,
    summary: "A deep, warm blend for slow cooked stews",
    description: [
      "A warm blend for beef and mutton stews that cook for several hours, with ginger and fennel on top of the usual sweet spices.",
      "Stir it into the pot at the start so it cooks down into the gravy.",
    ],
    usage: ["Nihari and paya", "Slow cooked mutton and beef", "Haleem and stews"],
    pairsWith: ["ginger-powder", "fennel-seed", "garam-masala"],
    ingredients: "Coriander, dried ginger, fennel, red chilli, cinnamon, cloves, black pepper, nutmeg, mace, green cardamom",
    variants: weights(220, 400, 940),
    isNew: true,
  }),
];

const setImages = (slug: string, name: string, members: string[]): Picture[] => [
  { src: `/products/${slug}.webp`, alt: `${name}, glass jars with brass lids` },
  ...members.filter((m) => VIEWS[m]?.includes("bowl")).map((m): Picture => ({ src: `/products/${m}-bowl.webp`, alt: `${SINGLES.find((p) => p.slug === m)?.name} in a brass bowl` })),
];

const giftSet = (slug: string, name: string, summary: string, description: string[], members: string[], price: number, compareAt?: number): Unwashed => ({
  slug,
  name,
  category: "gifts",
  summary,
  description,
  usage: ["A housewarming or wedding present", "Eid gifting", "Setting up a new kitchen"],
  pairsWith: members.slice(0, 3),
  ingredients: members.map((m) => SINGLES.find((p) => p.slug === m)!.name).join(", "),
  contents: members,
  variants: [{ id: "set", label: `${members.length} jars`, price, compareAt }],
  images: setImages(slug, name, members),
});

const SETS: Unwashed[] = [
  {
    slug: "masala-box",
    name: "Filled Masala Box",
    category: "gifts",
    summary: "Seven spices in a steel masala dabba",
    description: [
      "A round stainless steel box with seven inner cups, a spoon and a close fitting lid, filled with the spices used most often in a home kitchen.",
      "Keep it beside the stove and refill the cups from your jars as they empty.",
    ],
    usage: ["Daily cooking at the stove", "A gift for a new home", "Keeping a small kitchen organised"],
    pairsWith: ["turmeric-powder", "red-chilli-powder", "cumin-seed"],
    ingredients: "Ground turmeric, red chilli powder, ground coriander, cumin seed, black peppercorns, green cardamom, cloves",
    contents: ["turmeric-powder", "red-chilli-powder", "coriander-powder", "cumin-seed", "black-pepper", "green-cardamom", "cloves"],
    variants: [{ id: "set", label: "Box with 7 spices", price: 3450, compareAt: 3900 }],
    images: [
      { src: "/products/masala-box.webp", alt: "Open steel masala box with seven filled cups" },
      { src: "/products/masala-box-top.webp", alt: "The seven cups of the masala box seen from above" },
    ],
  },
  giftSet(
    "chai-spice-set",
    "Chai Spice Set",
    "Cardamom, cinnamon and chai masala",
    ["Everything needed for a spiced pot of tea: whole cardamom and cinnamon, and a jar of ready blended chai masala."],
    ["green-cardamom", "chai-masala", "cinnamon-quills"],
    2100
  ),
  giftSet(
    "biryani-spice-set",
    "Biryani Whole Spice Set",
    "Four whole spices for rice and meat",
    ["The aromatic whole spices that go into the pot before the rice: green cardamom, cloves, star anise and bay leaves."],
    ["green-cardamom", "cloves", "star-anise", "bay-leaf"],
    2450,
    2680
  ),
  giftSet(
    "whole-spice-set",
    "Whole Spice Starter Set",
    "Five whole spices for a new kitchen",
    ["A practical first shelf: black peppercorns, cumin, coriander, fennel and cloves in matching jars."],
    ["black-pepper", "cumin-seed", "coriander-seed", "fennel-seed", "cloves"],
    1550
  ),
  giftSet(
    "everyday-powder-set",
    "Everyday Powder Set",
    "Turmeric, red chilli and coriander",
    ["The three ground spices that start most home curries, in matching jars: turmeric, red chilli powder and ground coriander."],
    ["turmeric-powder", "red-chilli-powder", "coriander-powder"],
    540
  ),
  giftSet(
    "grill-spice-set",
    "Grill and Tikka Set",
    "Marinade, colour and a finishing sprinkle",
    ["What a barbecue night needs: tikka masala for the marinade, Kashmiri chilli for colour and chaat masala to finish at the table."],
    ["tikka-masala", "kashmiri-chilli-powder", "chaat-masala"],
    860,
    920
  ),
];

const WASH: Record<string, string> = {
  "black-pepper": "#e5ded3",
  "green-cardamom": "#e2e5cf",
  "cumin-seed": "#ecdfc4",
  cloves: "#eedbd1",
  "coriander-seed": "#ede1c6",
  "cinnamon-quills": "#efdac9",
  "star-anise": "#ecd9ce",
  "fennel-seed": "#e5e8cd",
  "whole-red-chilli": "#f1d6d0",
  "bay-leaf": "#dee3d1",
  "turmeric-powder": "#f5e3b5",
  "red-chilli-powder": "#f1d3cb",
  "coriander-powder": "#ebe2c4",
  "cumin-powder": "#eadbc4",
  "garam-masala": "#ebd8c8",
  "chai-masala": "#efdec8",
  "masala-box": "#e3e0da",
  "chai-spice-set": "#efdec8",
  "biryani-spice-set": "#e4e3cf",
  "whole-spice-set": "#e9dfd0",
  "kashmiri-chilli-powder": "#f1d3cb",
  "black-pepper-powder": "#e5ded3",
  "ginger-powder": "#eee0c6",
  "amchur-powder": "#efe3b9",
  "cinnamon-powder": "#efdac9",
  "chaat-masala": "#efe0c6",
  "biryani-masala": "#ebd5c2",
  "karahi-masala": "#f0d6c8",
  "tikka-masala": "#f1d3c8",
  "nihari-masala": "#e9d6c3",
  "everyday-powder-set": "#f5e3b5",
  "grill-spice-set": "#f1d6d0",
};

/** The built-in catalogue. It is what the shop shows until the owner imports it into the admin and starts changing it. */
export const DEFAULT_PRODUCTS: Product[] = [...SINGLES, ...GROCERY, ...SETS].map((p) => ({ ...p, wash: WASH[p.slug] ?? SHELF_WASH[p.category] ?? "#ece4d6" }));

/**
 * The products the shop shows right now. It is one array that is filled in place (see replaceProducts), so every file
 * that imports it sees the owner's saved catalogue as soon as it arrives, without any file having to change.
 */
export const PRODUCTS: Product[] = [...DEFAULT_PRODUCTS];

let bySlug = new Map(PRODUCTS.map((p) => [p.slug, p]));

/** Swap the shop's products for a new list, keeping the same array and index. Unpublished products are left out. */
export function replaceProducts(list: Product[]): void {
  PRODUCTS.splice(0, PRODUCTS.length, ...list.filter((p) => p.published !== false));
  bySlug = new Map(PRODUCTS.map((p) => [p.slug, p]));
}

export const getProduct = (slug: string) => bySlug.get(slug);

export const pickProducts = (slugs: string[]) => slugs.map((s) => bySlug.get(s)).filter((p): p is Product => !!p);

/** The size shown first: the middle one of three, which is 100 g for spices. */
export const defaultVariant = (p: Product) => p.variants[Math.min(1, p.variants.length - 1)];

export const getVariant = (p: Product, id: string) => p.variants.find((v) => v.id === id);

export const fromPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));

/** True when a size can be bought: its stock is not counted, or at least one is left. */
export const inStock = (v: Variant) => v.stock === undefined || v.stock > 0;

/** True when every size of a product is sold out. */
export const soldOut = (p: Product) => p.variants.every((v) => !inStock(v));

export const onSale = (p: Product) => p.variants.some((v) => v.compareAt && v.compareAt > v.price);

export const HEAT_LABEL = ["No heat", "Mild", "Medium", "Hot"] as const;
