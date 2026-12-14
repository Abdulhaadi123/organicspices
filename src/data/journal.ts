/**
 * The journal: short guides and recipes. Written for the store as sample content;
 * the business should read each article and adjust it to how it really cooks and packs.
 */

export interface Section {
  heading: string;
  text?: string[];
  list?: string[];
  steps?: string[];
}

export interface Cover {
  src: string;
  /** photographs of a table fill the frame; jars stand on a coloured card */
  fit: "cover" | "contain";
  wash: string;
}

export interface Entry {
  slug: string;
  title: string;
  summary: string;
  kind: "Guide" | "Recipe";
  /** reading time for a guide, cooking time for a recipe */
  time: string;
  serves?: string;
  cover: Cover;
  intro: string;
  ingredients?: string[];
  sections: Section[];
  /** products worth having for this article */
  products: string[];
}

const table = (name: string): Cover => ({ src: `/categories/${name}.webp`, fit: "cover", wash: "#d1c9bc" });
const jar = (slug: string, wash: string): Cover => ({ src: `/products/${slug}.webp`, fit: "contain", wash });

export const JOURNAL: Entry[] = [
  {
    slug: "whole-or-ground",
    title: "Whole or ground: which should you buy?",
    summary: "Why whole spices keep their aroma longer, and which ones are worth grinding yourself.",
    kind: "Guide",
    time: "4 min read",
    cover: table("whole"),
    intro: "Most spices can be bought either way. The difference is how long they hold their aroma and how much work you do at the stove.",
    sections: [
      {
        heading: "Why whole spices last longer",
        text: [
          "A whole seed or pod keeps its aromatic oils sealed inside until the moment you crush it. Once a spice is ground, far more of it is exposed to air, so the aroma fades sooner. That is why a jar of ground cumin that has been open for a year tastes flat next to cumin you toasted last week.",
        ],
      },
      {
        heading: "Buy whole for",
        text: ["Spices that go into hot oil at the start, or that are easy to grind in small amounts."],
        list: ["Cumin and coriander seed", "Black pepper", "Green cardamom", "Cloves and cinnamon", "Fennel seed", "Dried red chillies"],
      },
      {
        heading: "Buy ground for",
        text: ["Spices that are hard to grind well at home, or that you use by the spoonful every day."],
        list: ["Turmeric and dried ginger, which are tough roots that need a strong grinder", "Red chilli powder and Kashmiri chilli powder", "Dried mango powder (amchur)"],
      },
      {
        heading: "A simple way to decide",
        text: [
          "If you use a spice most days, buy a small jar of powder and finish it within a few months. If you use it now and then, buy it whole and grind a spoonful when you need it.",
          "Blends sit in the middle. They are ground, so they fade like any powder, but they save you measuring five or six spices every time you cook.",
        ],
      },
    ],
    products: ["cumin-seed", "black-pepper", "turmeric-powder", "red-chilli-powder"],
  },
  {
    slug: "toast-and-grind-whole-spices",
    title: "How to toast and grind whole spices",
    summary: "A dry pan, a few minutes and a clean grinder. The steps, and what to watch for.",
    kind: "Guide",
    time: "3 min read",
    cover: table("ground"),
    intro: "Toasting wakes up the oils in a whole spice. Grinding it straight afterwards gives a powder that smells far stronger than anything from a jar that has sat on a shelf.",
    sections: [
      {
        heading: "The method",
        steps: [
          "Heat a heavy, dry pan over medium-low heat. Do not add oil.",
          "Add one spice at a time. They toast at different speeds, so cumin and coriander seed should not share the pan with cloves or pepper.",
          "Shake or stir for one to two minutes, until the spice smells strong and is a shade darker.",
          "Tip it onto a plate and let it cool completely. Warm spices turn pasty in a grinder.",
          "Grind in short pulses in a spice grinder or a mortar. Sieve it if you want a fine powder.",
        ],
      },
      {
        heading: "What to watch for",
        list: [
          "If the smell turns sharp or bitter, the spice has burnt. Throw it out and start again; a burnt spice spoils the whole dish.",
          "Crush cardamom pods first and grind the seeds. The empty husks can go into a pot of tea.",
          "Wipe the grinder between spices, or run a spoonful of rice through it, so the flavours do not carry over.",
        ],
      },
      {
        heading: "How much to make",
        text: ["Grind only what you will use in the next week or two. Keep the rest of the spice whole, in a sealed jar, and grind again when you run out."],
      },
    ],
    products: ["cumin-seed", "coriander-seed", "black-pepper", "green-cardamom"],
  },
  {
    slug: "how-to-store-spices",
    title: "How to store spices so they last",
    summary: "Heat, light and damp are the three things that spoil a spice. How to keep all three away.",
    kind: "Guide",
    time: "3 min read",
    cover: jar("cumin-seed", "#ecdfc4"),
    intro: "Spices do not go off in a way that makes you ill, they just fade. A little care keeps them tasting the way they should for much longer.",
    sections: [
      {
        heading: "Keep them cool, dark and dry",
        list: [
          "Store jars in a cupboard, not on a shelf above the stove, where heat and steam reach them every day.",
          "Use a dry spoon. A damp spoon puts moisture in the jar and the powder will clump.",
          "Close the lid straight after use. Air is what fades a spice.",
        ],
      },
      {
        heading: "Write the date on the jar",
        text: ["It is easy to forget when something was bought. Put the month on the lid or label, so you know which jar to use first."],
      },
      {
        heading: "How long to keep them",
        text: ["As a rough guide, kept sealed and away from heat and light:"],
        list: ["Whole spices: about 12 months, often longer", "Ground spices: about 6 months", "Blends: about 6 months"],
      },
      {
        heading: "The smell test",
        text: ["Rub a pinch between your fingers and smell it. If the aroma is faint, the spice will add little to a dish. You can use more of it, or replace it."],
      },
      {
        heading: "Buy a size you will finish",
        text: ["A small jar that you finish in a few months is better than a large bag that sits for a year. Refill the jar from a fresh packet instead of topping up old spice."],
      },
    ],
    products: ["cumin-seed", "turmeric-powder", "garam-masala"],
  },
  {
    slug: "how-to-make-a-tadka",
    title: "How to make a tadka",
    summary: "Spices bloomed in hot oil and poured over daal, vegetables or yoghurt. The order matters.",
    kind: "Guide",
    time: "3 min read",
    cover: jar("whole-red-chilli", "#f1d6d0"),
    intro: "A tadka (also called tarka or baghar) is the last step in many daals and vegetable dishes. Spices are fried briefly in hot oil or ghee, then poured over the dish while they still sizzle.",
    sections: [
      {
        heading: "The order",
        steps: [
          "Heat two to three tablespoons of oil or ghee in a small pan until a cumin seed sizzles at once.",
          "Add bay leaf, cloves or a piece of cinnamon first, if you are using them. They need the longest.",
          "Add cumin seed and let it crackle for about 20 seconds.",
          "Add whole dried red chillies and a little sliced garlic. Stir until the garlic turns pale gold.",
          "Take the pan off the heat before adding chilli powder. It burns in seconds, and a pinch is enough.",
          "Pour it over the dish straight away and cover for a minute, so the aroma settles in.",
        ],
      },
      {
        heading: "Common mistakes",
        list: [
          "Oil that is too cool. The seeds soak it up instead of crackling.",
          "Oil that is too hot. The spices blacken before they release their flavour.",
          "Walking away. A tadka takes about a minute from start to finish.",
        ],
      },
    ],
    products: ["cumin-seed", "whole-red-chilli", "bay-leaf", "red-chilli-powder"],
  },
  {
    slug: "spices-for-biryani",
    title: "Spices for biryani: what goes where",
    summary: "Whole spices for the pot, ground masala for the meat and a finishing sprinkle for the layers.",
    kind: "Guide",
    time: "5 min read",
    cover: jar("biryani-spice-set", "#e4e3cf"),
    intro: "A good biryani uses spices in three places. Knowing which goes where explains why the dish smells the way it does, and stops you from adding everything at once.",
    sections: [
      {
        heading: "In the rice water: whole spices",
        text: ["Boil the rice with salt and a handful of whole spices. They scent the grains without leaving anything to chew. As a starting point for about 500 g of rice:"],
        list: ["4 green cardamom pods", "4 cloves", "1 piece of cinnamon", "2 bay leaves", "1 star anise", "6 black peppercorns"],
      },
      {
        heading: "In the marinade: ground masala",
        text: ["Mix a ground biryani masala into the yoghurt for the meat, with chilli, turmeric, ginger and garlic. Start with about two tablespoons for 1 kg of meat and adjust next time. Marinate for at least four hours."],
      },
      {
        heading: "In the layers: a light finish",
        text: ["When you layer the rice and meat, add a pinch of garam masala, fried onions, mint and coriander between each layer. This is where the fine, bright aroma comes from, so keep it light."],
      },
      {
        heading: "Then let it rest",
        text: ["Seal the pot and cook on low heat (dum) for the final steam. Rest it for ten minutes before opening, then lift the rice from the sides so the layers stay whole."],
      },
    ],
    products: ["biryani-masala", "biryani-spice-set", "green-cardamom", "garam-masala"],
  },
  {
    slug: "cardamom-chai",
    title: "Cardamom chai (doodh patti)",
    summary: "Milk tea simmered with cardamom and cinnamon, in about ten minutes.",
    kind: "Recipe",
    time: "10 min",
    serves: "Serves 2",
    cover: jar("chai-spice-set", "#efdec8"),
    intro: "The spices go in with the water, before the milk, so they have time to release their flavour without the milk boiling over.",
    ingredients: [
      "1 cup (240 ml) water",
      "1 cup (240 ml) whole milk",
      "2 teaspoons loose black tea",
      "3 green cardamom pods, lightly crushed",
      "1 small piece of cinnamon",
      "1 pinch ground ginger, or 1/4 teaspoon chai masala instead of the whole spices",
      "Sugar to taste",
    ],
    sections: [
      {
        heading: "Method",
        steps: [
          "Bring the water to the boil with the cardamom, cinnamon and ginger. Simmer for two minutes.",
          "Add the tea and simmer for two more minutes, until the water is dark.",
          "Pour in the milk and sugar. Bring it up to the boil and let it rise, then lower the heat.",
          "Repeat once more for a stronger cup. Strain into cups and serve hot.",
        ],
      },
      {
        heading: "Notes",
        list: ["Crush the pods just before cooking. Their flavour fades quickly once opened.", "Use the chai masala instead of the whole spices when you want the same cup every day."],
      },
    ],
    products: ["green-cardamom", "cinnamon-quills", "ginger-powder", "chai-masala"],
  },
  {
    slug: "chicken-karahi",
    title: "Chicken karahi",
    summary: "A tomato based wok dish, finished with ginger and green chilli.",
    kind: "Recipe",
    time: "50 min",
    serves: "Serves 4",
    cover: jar("karahi-masala", "#f0d6c8"),
    intro: "Karahi is cooked fast, in a heavy wok, with very little water. The tomatoes make the sauce, and the oil separating at the edge tells you it is ready.",
    ingredients: [
      "1 kg chicken pieces, on the bone",
      "1/3 cup (80 ml) oil",
      "2 tablespoons ginger and garlic paste",
      "600 g ripe tomatoes, chopped",
      "1 1/2 tablespoons karahi masala",
      "1 teaspoon Kashmiri chilli powder, for colour",
      "Salt to taste",
      "4 green chillies, slit",
      "2 tablespoons ginger, cut into thin strips",
      "A handful of fresh coriander",
    ],
    sections: [
      {
        heading: "Method",
        steps: [
          "Heat the oil in a wok over high heat. Fry the chicken until the pieces are lightly golden, about 8 minutes.",
          "Add the ginger and garlic paste and cook for two minutes, stirring.",
          "Add the tomatoes and a little salt. Cover and cook on medium heat until the tomatoes have broken down and the chicken is tender, about 20 minutes.",
          "Uncover, add the karahi masala and the Kashmiri chilli powder, and cook on high heat, stirring, until the oil separates from the sauce.",
          "Add the green chillies and ginger, cook for two more minutes and finish with coriander.",
        ],
      },
      {
        heading: "Serve with",
        text: ["Fresh naan or roti, sliced onion and lemon."],
      },
    ],
    products: ["karahi-masala", "kashmiri-chilli-powder", "black-pepper-powder"],
  },
  {
    slug: "chicken-tikka",
    title: "Chicken tikka",
    summary: "A yoghurt marinade, a hot grill and a squeeze of lemon.",
    kind: "Recipe",
    time: "25 min, plus marinating",
    serves: "Serves 4",
    cover: jar("tikka-masala", "#f1d3c8"),
    intro: "The marinade does the work. Leave the chicken in it for at least four hours, and cook it hot so the outside chars before the inside dries out.",
    ingredients: [
      "800 g boneless chicken thigh, in large pieces",
      "1/2 cup (120 g) thick yoghurt",
      "2 tablespoons lemon juice, plus wedges to serve",
      "2 tablespoons oil, plus more for brushing",
      "2 tablespoons tikka masala",
      "1 tablespoon ginger and garlic paste",
      "1 teaspoon Kashmiri chilli powder",
      "Salt, if needed (the masala contains some)",
      "Chaat masala, to finish",
    ],
    sections: [
      {
        heading: "Method",
        steps: [
          "Mix the yoghurt, lemon juice, oil, tikka masala, ginger and garlic paste and chilli powder. Taste and add salt if needed.",
          "Coat the chicken in the marinade. Cover and refrigerate for at least four hours, or overnight.",
          "Take the chicken out 30 minutes before cooking. Thread it onto skewers.",
          "Grill on high heat, or roast at 230 °C, for 15 to 20 minutes, turning and brushing with a little oil, until charred at the edges and cooked through, with clear juices.",
          "Finish with chaat masala and lemon, and serve with onions and chutney.",
        ],
      },
    ],
    products: ["tikka-masala", "kashmiri-chilli-powder", "chaat-masala", "grill-spice-set"],
  },
  {
    slug: "fruit-chaat",
    title: "Fruit chaat",
    summary: "Cut fruit with chaat masala, lemon and a little pepper. Ready in ten minutes.",
    kind: "Recipe",
    time: "10 min",
    serves: "Serves 4",
    cover: jar("chaat-masala", "#efe0c6"),
    intro: "A plate of cut fruit becomes a snack with salt, sourness and a little heat. Use whatever is in season and firm enough to hold its shape.",
    ingredients: [
      "4 cups mixed fruit: apple, guava, banana, pomegranate seeds, orange segments",
      "1 tablespoon lemon juice",
      "1 teaspoon chaat masala",
      "1/4 teaspoon ground black pepper",
      "1/2 teaspoon dried mango powder (optional, for extra sourness)",
      "A few mint leaves",
    ],
    sections: [
      {
        heading: "Method",
        steps: [
          "Cut the fruit into bite sized pieces and put it in a large bowl.",
          "Add the lemon juice, chaat masala, pepper and dried mango powder. Toss gently.",
          "Rest for five minutes so the fruit takes up the seasoning, then add the mint and serve.",
        ],
      },
      {
        heading: "Tips",
        list: ["Add banana last, so it does not go soft.", "Taste before adding more chaat masala. It contains salt."],
      },
    ],
    products: ["chaat-masala", "amchur-powder", "black-pepper-powder"],
  },
];

export const getEntry = (slug: string) => JOURNAL.find((e) => e.slug === slug);
