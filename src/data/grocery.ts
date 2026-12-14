/**
 * The pantry beyond the spice shelf: dry fruits and nuts, daal and pulses, ghee and oils, rice and flour, tea, sugar and honey.
 * Names, sizes and prices are sample content to be confirmed by the business before launch. Pictures are rendered from /render.
 */
import type { CategoryId, Picture, Product, SizeId, Variant } from "./products";

type Pack = "jar" | "pouch" | "bottle";
type Entry = Omit<Product, "images" | "wash" | "category" | "pack"> & { pack?: Pack };

const WRAP: Record<Pack, string> = { jar: "in a glass jar with a brass lid", pouch: "in a kraft paper bag", bottle: "in a glass bottle" };

const v = (id: SizeId, label: string, price: number, compareAt?: number): Variant => ({ id, label, price, compareAt });

const pictures = (slug: string, name: string, pack: Pack): Picture[] => [
  { src: `/products/${slug}.webp`, alt: `${name} ${WRAP[pack]}` },
  { src: `/products/${slug}-bowl.webp`, alt: `${name} in a brass bowl` },
  { src: `/products/${slug}-close.webp`, alt: `Close view of ${name.toLowerCase()}` },
];

const shelf =
  (category: CategoryId) =>
  ({ pack = "jar", ...p }: Entry): Omit<Product, "wash"> => ({ ...p, category, pack: pack === "jar" ? undefined : pack, images: pictures(p.slug, p.name, pack) });

const dry = shelf("dryfruits");
const pulse = shelf("pulses");
const ghee = shelf("ghee");
const rice = shelf("rice");
const tea = shelf("tea");
const ground = shelf("ground");

export const GROCERY: Omit<Product, "wash">[] = [
  // ------------------------------------------------------------------ dry fruits and nuts
  dry({
    slug: "almonds",
    name: "Almonds",
    local: "Badam",
    summary: "Crisp, mildly sweet kernels",
    description: [
      "Whole almond kernels with the brown skin left on. They are crisp and mildly sweet, and they keep well in a closed jar.",
      "Eat a handful as a snack, or soak them overnight and slip off the skins for a softer bite.",
    ],
    usage: ["Soak overnight and eat in the morning", "Chop into kheer, halwa and firni", "Grind into badam milk and thandai"],
    pairsWith: ["cashews", "pistachios", "green-cardamom"],
    ingredients: "Almonds",
    variants: [v("250g", "250 g", 1150), v("500g", "500 g", 2200), v("1kg", "1 kg", 4200)],
  }),
  dry({
    slug: "cashews",
    name: "Cashews",
    local: "Kaju",
    summary: "Creamy and mild, for gravies and sweets",
    description: [
      "Whole cashew kernels, ivory in colour and buttery in texture. They are gentle enough for sweets and rich enough to thicken a gravy.",
      "Soak a handful in warm water and blend to a paste for korma, or fry them in ghee for pulao and biryani.",
    ],
    usage: ["Blend into korma and white karahi", "Fry in ghee for pulao and biryani", "Toast with a little salt as a snack"],
    pairsWith: ["almonds", "raisins", "green-cardamom"],
    ingredients: "Cashew kernels",
    variants: [v("250g", "250 g", 1350), v("500g", "500 g", 2600), v("1kg", "1 kg", 5000)],
    isNew: true,
  }),
  dry({
    slug: "pistachios",
    name: "Pistachios",
    local: "Pista",
    summary: "Shelled green kernels for desserts and garnish",
    description: [
      "Shelled pistachio kernels with a green centre and a thin purple skin. The flavour is sweet and slightly resinous.",
      "Slice or crush them over kheer, kulfi and halwa, or stir them through sweet rice.",
    ],
    usage: ["Garnish kheer, falooda and kulfi", "Add to zarda and sweet rice", "Grind into cakes and biscuits"],
    pairsWith: ["almonds", "green-cardamom", "cashews"],
    ingredients: "Shelled pistachios",
    variants: [v("100g", "100 g", 780), v("250g", "250 g", 1850), v("500g", "500 g", 3600)],
  }),
  dry({
    slug: "walnuts",
    name: "Walnut Halves",
    local: "Akhrot",
    summary: "Rich halves for baking and breakfast",
    description: [
      "Light walnut halves with a rich, slightly tannic flavour. Their oils turn stale sooner than other nuts do, so keep the jar closed and in a cool cupboard.",
      "Toast them lightly before using for a rounder flavour.",
    ],
    usage: ["Fold into brownies and banana bread", "Scatter over oats and salads", "Chop into halwa and chutney"],
    pairsWith: ["almonds", "honey", "dates"],
    ingredients: "Walnut kernels",
    variants: [v("250g", "250 g", 900), v("500g", "500 g", 1700), v("1kg", "1 kg", 3300)],
  }),
  dry({
    slug: "raisins",
    name: "Raisins",
    local: "Kishmish",
    summary: "Soft, sweet and golden brown",
    description: [
      "Seedless sun-dried grapes that stay soft and sweet. They plump up quickly in warm water or hot rice.",
      "Add a spoonful to pulao, zarda or kheer, or keep a jar on the counter for snacking.",
    ],
    usage: ["Pulao and zarda", "Kheer and sheer khurma", "Oats, yoghurt and cakes"],
    pairsWith: ["almonds", "cashews", "green-cardamom"],
    ingredients: "Raisins",
    variants: [v("250g", "250 g", 450), v("500g", "500 g", 850), v("1kg", "1 kg", 1600)],
  }),
  dry({
    slug: "dates",
    name: "Dates",
    local: "Khajoor",
    summary: "Soft, dark and sweet like caramel",
    description: [
      "Whole dried dates with a soft, sticky centre and a deep caramel flavour. They are the traditional way to break a fast and a natural sweetener for desserts.",
      "Remove the stone and stuff each date with an almond, or chop them into oats, cakes and halwa.",
    ],
    usage: ["Break the fast at iftar", "Stuff with almonds or walnuts", "Blend into milkshakes and baking"],
    pairsWith: ["almonds", "walnuts", "honey"],
    ingredients: "Dates",
    variants: [v("250g", "250 g", 350), v("500g", "500 g", 650), v("1kg", "1 kg", 1200)],
  }),
  dry({
    slug: "dried-figs",
    name: "Dried Figs",
    local: "Anjeer",
    summary: "Chewy and honey sweet, with crunchy seeds",
    description: [
      "Whole dried figs, chewy and sweet, with tiny seeds that crunch. Soak them overnight for a softer fruit, or use them dry in baking.",
      "Slice into oats and yoghurt, or simmer with a little water for a quick compote.",
    ],
    usage: ["Soak overnight and eat in the morning", "Slice into oats and yoghurt", "Simmer into a compote"],
    pairsWith: ["almonds", "walnuts", "honey"],
    ingredients: "Dried figs",
    variants: [v("250g", "250 g", 750), v("500g", "500 g", 1450), v("1kg", "1 kg", 2800)],
  }),
  dry({
    slug: "dried-apricots",
    name: "Dried Apricots",
    local: "Khubani",
    summary: "Sweet and tart, soft to chew",
    description: [
      "Halved dried apricots with a sweet and tart flavour and a soft chew. Soak them in warm water first if you want to cook with them.",
      "They are the base of khubani ka meetha, and a fruity addition to pulao and slow cooked meat.",
    ],
    usage: ["Khubani ka meetha", "Add to pulao and slow cooked meat", "Chop into muesli and cakes"],
    pairsWith: ["almonds", "cashews", "raisins"],
    ingredients: "Dried apricots",
    variants: [v("250g", "250 g", 600), v("500g", "500 g", 1150), v("1kg", "1 kg", 2200)],
  }),
  dry({
    slug: "peanuts",
    name: "Peanuts",
    local: "Mungphali",
    summary: "Raw kernels to roast, crush or grind",
    description: [
      "Raw shelled peanuts with the red skin on. Dry roast them in a pan until they smell nutty, then salt them for a snack.",
      "Crush roasted peanuts over chaat and salads, or grind them for chutney.",
    ],
    usage: ["Dry roast and salt", "Crush over chaat and salads", "Grind into chutney"],
    pairsWith: ["chaat-masala", "red-chilli-powder", "cumin-seed"],
    ingredients: "Peanuts",
    variants: [v("250g", "250 g", 220), v("500g", "500 g", 400), v("1kg", "1 kg", 760)],
  }),

  // ------------------------------------------------------------------ daal and pulses
  pulse({
    slug: "masoor-daal",
    name: "Masoor Daal",
    local: "Red Lentils",
    summary: "Cooks soft and creamy in twenty minutes",
    description: [
      "Split red lentils that cook quickly and collapse into a smooth daal. They need no soaking.",
      "Rinse until the water runs clear, simmer with turmeric, and finish with a tadka of cumin and garlic.",
    ],
    usage: ["Everyday daal with a garlic tadka", "Soups and khichdi", "Binder for kebab mixtures"],
    pairsWith: ["turmeric-powder", "cumin-seed", "whole-red-chilli"],
    ingredients: "Split red lentils",
    variants: [v("500g", "500 g", 190), v("1kg", "1 kg", 360), v("2kg", "2 kg", 700)],
  }),
  pulse({
    slug: "moong-daal",
    name: "Moong Daal",
    local: "Split Mung",
    summary: "Light and quick to cook",
    description: [
      "Yellow split mung beans with the skins removed. They cook in about twenty minutes and stay light on the plate.",
      "Cook until soft, then stir through a tadka of ghee, cumin and red chilli.",
    ],
    usage: ["Plain daal and khichdi", "Moong daal halwa with ghee and milk", "Soak and grind for savoury pancakes"],
    pairsWith: ["turmeric-powder", "cumin-seed", "desi-ghee"],
    ingredients: "Split mung beans",
    variants: [v("500g", "500 g", 230), v("1kg", "1 kg", 440), v("2kg", "2 kg", 860)],
  }),
  pulse({
    slug: "chana-daal",
    name: "Chana Daal",
    local: "Split Chickpeas",
    summary: "Nutty and firm, holds its shape",
    description: [
      "Split and polished chickpeas with a nutty flavour. They keep their shape longer than other daals, so they need a soak first.",
      "Soak for two hours, cook with turmeric until tender, and finish with a hot tadka.",
    ],
    usage: ["Daal with a hot tadka", "Shami kebab mixture", "Haleem and daal gosht"],
    pairsWith: ["turmeric-powder", "garam-masala", "cumin-seed"],
    ingredients: "Split chickpeas",
    variants: [v("500g", "500 g", 210), v("1kg", "1 kg", 400), v("2kg", "2 kg", 780)],
  }),
  pulse({
    slug: "mash-daal",
    name: "Mash Daal",
    local: "Split Urad",
    summary: "Creamy white daal with a rich body",
    description: [
      "Skinless split urad beans, cream coloured and very soft once cooked. They give daal a thick, creamy body.",
      "Soak for an hour, cook gently, and finish with ginger, garlic and fried onions.",
    ],
    usage: ["Daal mash with fried onion", "Dahi bhalla", "Soak and grind for vada"],
    pairsWith: ["cumin-seed", "black-pepper", "ginger-powder"],
    ingredients: "Split urad beans",
    variants: [v("500g", "500 g", 420), v("1kg", "1 kg", 820), v("2kg", "2 kg", 1600)],
  }),
  pulse({
    slug: "toor-daal",
    name: "Toor Daal",
    local: "Arhar",
    summary: "Earthy and thick, a daily daal",
    description: [
      "Split pigeon peas with a golden colour and an earthy flavour. They cook down to a thick daal and are the base of sambar.",
      "Rinse well and cook with turmeric until soft, then mash lightly before the tadka.",
    ],
    usage: ["Everyday thick daal", "Sambar", "Daal with rice and a squeeze of lemon"],
    pairsWith: ["turmeric-powder", "cumin-seed", "whole-red-chilli"],
    ingredients: "Split pigeon peas",
    variants: [v("500g", "500 g", 280), v("1kg", "1 kg", 540), v("2kg", "2 kg", 1050)],
  }),
  pulse({
    slug: "sabut-moong",
    name: "Whole Moong",
    local: "Sabut Moong",
    summary: "Green whole beans with an earthy flavour",
    description: [
      "Whole green mung beans with the skin on. They cook to a soft, earthy daal and sprout within a couple of days.",
      "Soak for a few hours first, then simmer with turmeric and salt.",
    ],
    usage: ["Sabut moong daal", "Sprouts for salads and chaat", "Khichdi"],
    pairsWith: ["turmeric-powder", "cumin-seed", "garam-masala"],
    ingredients: "Whole green mung beans",
    variants: [v("500g", "500 g", 240), v("1kg", "1 kg", 460), v("2kg", "2 kg", 900)],
  }),
  pulse({
    slug: "kala-chana",
    name: "Black Chickpeas",
    local: "Kala Chana",
    summary: "Small, firm and nutty",
    description: [
      "Small dark brown chickpeas with a firm bite and a nutty flavour. Soak them overnight before cooking.",
      "They hold their shape well in curries, and they are the usual choice for chana chaat.",
    ],
    usage: ["Chana chaat", "Curry with onion and tomato", "Dry roast for a snack"],
    pairsWith: ["chaat-masala", "cumin-seed", "amchur-powder"],
    ingredients: "Black chickpeas",
    variants: [v("500g", "500 g", 200), v("1kg", "1 kg", 380), v("2kg", "2 kg", 740)],
  }),
  pulse({
    slug: "kabuli-chana",
    name: "White Chickpeas",
    local: "Kabuli Chana",
    summary: "Large, creamy chickpeas for chole and salads",
    description: [
      "Large cream coloured chickpeas that turn soft and creamy when cooked. Soak overnight, then boil until a chickpea crushes easily between two fingers.",
      "Cooked chickpeas keep in the fridge for three days.",
    ],
    usage: ["Chole and channay", "Hummus and salads", "Chana pulao"],
    pairsWith: ["garam-masala", "amchur-powder", "cumin-seed"],
    ingredients: "White chickpeas",
    variants: [v("500g", "500 g", 330), v("1kg", "1 kg", 640), v("2kg", "2 kg", 1250)],
  }),
  pulse({
    slug: "red-kidney-beans",
    name: "Red Kidney Beans",
    local: "Rajma",
    summary: "Soft, hearty beans for slow curries",
    description: [
      "Dark red kidney beans that cook soft inside and keep their shape. Soak overnight, then boil hard for ten minutes before simmering until tender.",
      "Rajma is usually served with plain rice.",
    ],
    usage: ["Rajma with rice", "Chilli and stews", "Cold bean salads"],
    pairsWith: ["basmati-rice", "garam-masala", "red-chilli-powder"],
    ingredients: "Red kidney beans",
    variants: [v("500g", "500 g", 360), v("1kg", "1 kg", 700), v("2kg", "2 kg", 1360)],
  }),

  // ------------------------------------------------------------------ ghee and oils
  ghee({
    slug: "desi-ghee",
    name: "Desi Ghee",
    local: "Clarified Butter",
    summary: "Rich, nutty and golden",
    description: [
      "Clarified butter with a golden colour and a rich, nutty smell. It stands up to high heat, so it suits tadka, frying and parathas.",
      "Keep the jar closed and use a dry spoon.",
    ],
    usage: ["Tadka for daal and vegetables", "Parathas and halwa", "Biryani and pulao"],
    pairsWith: ["basmati-rice", "cumin-seed", "masoor-daal"],
    ingredients: "Clarified butter",
    variants: [v("500g", "500 g", 1750), v("1kg", "1 kg", 3400), v("2kg", "2 kg", 6700)],
    isNew: true,
  }),
  ghee({
    slug: "cow-ghee",
    name: "Cow Ghee",
    local: "Gaye Ka Ghee",
    summary: "Light and mild, from cow's milk",
    description: [
      "Ghee made from cow's milk, lighter in colour and milder in flavour than desi ghee.",
      "A good everyday choice for rotis, rice and sweets when you want the flavour to stay gentle.",
    ],
    usage: ["Spread on rotis and parathas", "Rice, khichdi and daal", "Sooji and besan sweets"],
    pairsWith: ["atta", "moong-daal", "sooji"],
    ingredients: "Clarified cow's butter",
    variants: [v("500g", "500 g", 1950), v("1kg", "1 kg", 3800), v("2kg", "2 kg", 7500)],
  }),
  ghee({
    slug: "coconut-oil",
    name: "Coconut Oil",
    local: "Nariyal Tail",
    summary: "Mild coconut flavour for cooking and baking",
    description: [
      "Coconut oil that sets solid in a cool room and turns liquid above about 24 degrees. Its mild coconut flavour suits curries, baking and shallow frying.",
      "Scoop it with a clean dry spoon and keep the jar away from the stove.",
    ],
    usage: ["Coconut and fish curries", "Baking and granola", "Shallow frying"],
    pairsWith: ["whole-red-chilli", "turmeric-powder", "cumin-seed"],
    ingredients: "Coconut oil",
    variants: [v("250ml", "250 ml", 480), v("500ml", "500 ml", 900), v("1l", "1 L", 1700)],
  }),
  ghee({
    slug: "mustard-oil",
    name: "Mustard Oil",
    local: "Sarson Ka Tel",
    summary: "Pungent oil for pickles and frying",
    description: [
      "A pungent golden oil pressed from mustard seeds. Heat it until it just begins to smoke before cooking, which mellows the sharpness.",
      "The traditional oil for pickles, and for frying fish and vegetables.",
    ],
    usage: ["Achaar and pickles", "Fish and vegetable frying", "Tadka for saag"],
    pairsWith: ["whole-red-chilli", "cumin-seed", "turmeric-powder"],
    ingredients: "Mustard oil",
    pack: "bottle",
    variants: [v("500ml", "500 ml", 520), v("1l", "1 L", 980), v("3l", "3 L", 2850)],
  }),
  ghee({
    slug: "olive-oil",
    name: "Olive Oil",
    local: "Zaitoon Ka Tel",
    summary: "Fruity oil for salads and gentle cooking",
    description: [
      "A green gold oil with a fruity, slightly peppery flavour. It is best for salads, dips and gentle cooking rather than deep frying.",
      "Store it in a cool, dark cupboard with the cap on.",
    ],
    usage: ["Salad dressings", "Drizzle over hummus and soup", "Light sautéing"],
    pairsWith: ["black-pepper", "kabuli-chana", "walnuts"],
    ingredients: "Olive oil",
    pack: "bottle",
    variants: [v("250ml", "250 ml", 1150), v("500ml", "500 ml", 2100), v("1l", "1 L", 3900)],
  }),
  ghee({
    slug: "sunflower-oil",
    name: "Sunflower Oil",
    local: "Surajmukhi Tel",
    summary: "A light, neutral oil for everyday cooking",
    description: [
      "A pale, light oil with little flavour of its own, so the spices and ingredients stay in front. It suits frying, baking and everyday curries.",
      "Buy the larger bottle if you cook daily.",
    ],
    usage: ["Everyday curries and frying", "Baking", "Marinades"],
    pairsWith: ["turmeric-powder", "red-chilli-powder", "cumin-seed"],
    ingredients: "Sunflower oil",
    pack: "bottle",
    variants: [v("1l", "1 L", 620), v("3l", "3 L", 1800), v("5l", "5 L", 2950)],
  }),

  // ------------------------------------------------------------------ rice and flour
  rice({
    slug: "basmati-rice",
    name: "Basmati Rice",
    local: "Chawal",
    summary: "Long, slender grains that cook fluffy",
    description: [
      "Aged long grain rice that stretches to nearly twice its length as it cooks. Rinse until the water runs clear and soak for thirty minutes for fluffy, separate grains.",
      "The usual choice for biryani, pulao and plain steamed rice.",
    ],
    usage: ["Biryani and pulao", "Plain boiled rice", "Zarda and kheer"],
    pairsWith: ["biryani-masala", "cumin-seed", "green-cardamom"],
    ingredients: "Basmati rice",
    pack: "pouch",
    variants: [v("1kg", "1 kg", 360), v("5kg", "5 kg", 1750), v("10kg", "10 kg", 3400)],
  }),
  rice({
    slug: "sella-rice",
    name: "Sella Basmati",
    local: "Golden Sella",
    summary: "Parboiled grains that stay firm and separate",
    description: [
      "Parboiled basmati with a pale gold colour. The grains stay firm and separate, which makes them forgiving for biryani and for cooking in large batches.",
      "Soak for thirty minutes and boil in plenty of salted water.",
    ],
    usage: ["Biryani for a crowd", "Pulao and yakhni pulao", "Everyday rice"],
    pairsWith: ["biryani-masala", "cinnamon-quills", "bay-leaf"],
    ingredients: "Parboiled basmati rice",
    pack: "pouch",
    variants: [v("1kg", "1 kg", 330), v("5kg", "5 kg", 1600), v("10kg", "10 kg", 3100)],
  }),
  rice({
    slug: "atta",
    name: "Whole Wheat Atta",
    local: "Gandum Ka Atta",
    summary: "Fine wholemeal flour for soft rotis",
    description: [
      "Fine wholemeal wheat flour for rotis, chapatis and parathas. Knead with warm water and rest the dough for fifteen minutes before rolling.",
      "Keep the bag rolled shut in a dry cupboard.",
    ],
    usage: ["Roti and chapati", "Parathas", "Puri dough"],
    pairsWith: ["desi-ghee", "masoor-daal", "turmeric-powder"],
    ingredients: "Whole wheat",
    pack: "pouch",
    variants: [v("5kg", "5 kg", 950), v("10kg", "10 kg", 1850), v("20kg", "20 kg", 3600)],
  }),
  rice({
    slug: "besan",
    name: "Gram Flour",
    local: "Besan",
    summary: "Fine chickpea flour for batters and sweets",
    description: [
      "Flour ground from split chickpeas. It binds the batter for pakoras, thickens kadhi and sets into ladoo.",
      "Sift before using, and roast it gently in ghee for sweets until it smells nutty.",
    ],
    usage: ["Pakora and kadhi batter", "Besan ladoo", "Savoury pancakes"],
    pairsWith: ["turmeric-powder", "chaat-masala", "cumin-seed"],
    ingredients: "Split chickpeas",
    pack: "pouch",
    variants: [v("500g", "500 g", 190), v("1kg", "1 kg", 360), v("2kg", "2 kg", 700)],
  }),
  rice({
    slug: "sooji",
    name: "Semolina",
    local: "Sooji",
    summary: "Granular wheat for halwa and upma",
    description: [
      "Coarse, pale wheat semolina. Roasted in ghee, it turns into sooji halwa; roasted with onions and vegetables it makes upma.",
      "Stir constantly while roasting so the grains colour evenly.",
    ],
    usage: ["Sooji halwa", "Upma", "Coating for fried fish and cutlets"],
    pairsWith: ["desi-ghee", "green-cardamom", "raisins"],
    ingredients: "Wheat semolina",
    pack: "pouch",
    variants: [v("500g", "500 g", 150), v("1kg", "1 kg", 290), v("2kg", "2 kg", 560)],
  }),
  rice({
    slug: "maida",
    name: "Refined Flour",
    local: "Maida",
    summary: "Fine white flour for baking and frying",
    description: [
      "Fine white wheat flour with the bran removed. It gives lightness to naan, samosa pastry and cakes, and thickens white sauce.",
      "Sift it once before baking.",
    ],
    usage: ["Naan and samosa pastry", "Cakes and biscuits", "Thickening white sauce"],
    pairsWith: ["sunflower-oil", "sugar", "desi-ghee"],
    ingredients: "Refined wheat flour",
    pack: "pouch",
    variants: [v("1kg", "1 kg", 170), v("2kg", "2 kg", 330), v("5kg", "5 kg", 800)],
  }),

  // ------------------------------------------------------------------ tea, sugar and honey
  tea({
    slug: "black-tea",
    name: "Black Tea",
    local: "Chai Patti",
    summary: "Strong leaf tea for doodh patti",
    description: [
      "Broken black tea leaves that brew a dark, strong cup. Boil with milk and a crushed cardamom pod for doodh patti chai.",
      "One heaped teaspoon makes a cup.",
    ],
    usage: ["Doodh patti chai", "Iced tea", "Masala chai with chai masala"],
    pairsWith: ["green-cardamom", "chai-masala", "sugar"],
    ingredients: "Black tea",
    variants: [v("250g", "250 g", 450), v("500g", "500 g", 850), v("1kg", "1 kg", 1600)],
  }),
  tea({
    slug: "green-tea",
    name: "Green Tea",
    local: "Sabz Chai",
    summary: "Light, grassy leaves for a gentle cup",
    description: [
      "Green tea leaves rolled into small curls. Brew with water just off the boil for two minutes so the cup stays sweet and not bitter.",
      "The leaves can be brewed twice.",
    ],
    usage: ["A plain light cup", "Kahwa with cardamom and cinnamon", "Iced green tea with lemon"],
    pairsWith: ["cinnamon-quills", "green-cardamom", "honey"],
    ingredients: "Green tea",
    variants: [v("50g", "50 g", 280), v("100g", "100 g", 520), v("250g", "250 g", 1200)],
  }),
  tea({
    slug: "sugar",
    name: "White Sugar",
    local: "Cheeni",
    summary: "Fine, clean crystals",
    description: [
      "Fine white granulated sugar for tea, desserts and sherbet. Store it in a dry, closed container so it does not clump.",
      "Dissolves quickly in hot and cold drinks.",
    ],
    usage: ["Chai and sherbet", "Baking", "Sugar syrup for gulab jamun"],
    pairsWith: ["black-tea", "green-cardamom", "maida"],
    ingredients: "Sugar",
    pack: "pouch",
    variants: [v("1kg", "1 kg", 190), v("2kg", "2 kg", 370), v("5kg", "5 kg", 900)],
  }),
  tea({
    slug: "jaggery",
    name: "Jaggery",
    local: "Gur",
    summary: "Dark, earthy cane sugar in lumps",
    description: [
      "Unrefined cane sugar pressed into lumps, with a deep, molasses-like sweetness. Grate it or melt it into hot water, milk or tea.",
      "Break it with a heavy spoon and keep the jar tightly closed.",
    ],
    usage: ["Gur wali chai", "Meethay chawal and halwa", "Sweetening winter drinks"],
    pairsWith: ["black-tea", "ginger-powder", "desi-ghee"],
    ingredients: "Cane jaggery",
    variants: [v("500g", "500 g", 220), v("1kg", "1 kg", 420), v("2kg", "2 kg", 820)],
  }),
  tea({
    slug: "honey",
    name: "Honey",
    local: "Shehad",
    summary: "Thick, golden honey for the table and tea",
    description: [
      "Honey with a smooth golden pour. Stir it into warm, not boiling, water or tea, or spread it on bread and parathas.",
      "Honey may thicken or set in a cool room; stand the jar in warm water to loosen it.",
    ],
    usage: ["Warm water with lemon", "Spread on bread and paratha", "Drizzle over yoghurt and oats"],
    pairsWith: ["walnuts", "green-tea", "dates"],
    ingredients: "Honey",
    variants: [v("250g", "250 g", 750), v("500g", "500 g", 1400), v("1kg", "1 kg", 2650)],
    isNew: true,
  }),
  // ------------------------------------------------------------------ pantry salt, on the ground spice shelf
  ground({
    slug: "pink-salt",
    name: "Pink Salt",
    local: "Gulabi Namak",
    summary: "Mild rock salt with a rounded flavour",
    description: [
      "Fine pink rock salt with a mild, rounded saltiness. Good at the table, over chaat and fruit, and in raita and salad.",
      "Use it like any other salt; the flavour is gentler, so taste before adding more.",
    ],
    usage: ["Table salt", "Chaat and fruit", "Raita and salads"],
    pairsWith: ["chaat-masala", "cumin-seed", "black-pepper-powder"],
    ingredients: "Rock salt",
    variants: [v("250g", "250 g", 90), v("500g", "500 g", 160), v("1kg", "1 kg", 300)],
  }),
];

/** The soft colour each shelf's cards stand on. */
export const SHELF_WASH: Partial<Record<CategoryId, string>> = {
  dryfruits: "#eee0cc",
  pulses: "#efe2c4",
  ghee: "#f2e5b6",
  rice: "#eaded0",
  tea: "#e8e3d2",
};

