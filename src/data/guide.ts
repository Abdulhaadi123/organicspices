/** What each spice tastes like and when to add it. Sample content; the business should check it against how it cooks. */
export interface Note {
  taste: string;
  when: string;
}

export const GUIDE: Record<string, Note> = {
  "black-pepper": { taste: "Sharp, woody heat", when: "In the oil at the start, or crushed over a finished dish" },
  "green-cardamom": { taste: "Sweet, floral and cool", when: "Whole in the oil or the teapot; crush the seeds for desserts" },
  "cumin-seed": { taste: "Earthy, warm, a little bitter", when: "Sizzled in hot oil first, or toasted and ground" },
  cloves: { taste: "Strong, sweet and slightly numbing", when: "A few whole in the oil; use sparingly" },
  "coriander-seed": { taste: "Citrusy, mild and nutty", when: "Toasted and crushed, or whole in the oil" },
  "cinnamon-quills": { taste: "Sweet and woody", when: "A piece in the oil, the rice water or the teapot" },
  "star-anise": { taste: "Sweet, like liquorice", when: "One or two pods in stock, rice or sauce; take them out before serving" },
  "fennel-seed": { taste: "Sweet and aniseed-like", when: "In the oil, in meat dishes, or chewed after a meal" },
  "whole-red-chilli": { taste: "Smoky and hot", when: "Fried in a tadka, or soaked and ground into a paste" },
  "bay-leaf": { taste: "Faintly herbal and minty", when: "In the oil or the pot at the start; take it out before serving" },
  "turmeric-powder": { taste: "Earthy, slightly bitter", when: "After the onions and before the liquid, stirred briefly in oil" },
  "red-chilli-powder": { taste: "Clean, direct heat", when: "With the tomatoes, so the raw edge cooks off" },
  "coriander-powder": { taste: "Mild and citrusy; thickens gravy", when: "With the tomatoes" },
  "cumin-powder": { taste: "Earthy and warm", when: "With the other ground spices, or over raita" },
  "kashmiri-chilli-powder": { taste: "Mild, mostly colour", when: "In marinades, or with the onions for a deep red gravy" },
  "black-pepper-powder": { taste: "Sharp, dry heat", when: "Near the end of cooking, or at the table" },
  "ginger-powder": { taste: "Warm and dry", when: "Early in the pot, in tea, or in batters" },
  "amchur-powder": { taste: "Sour and fruity", when: "Near the end of cooking, or sprinkled over snacks" },
  "cinnamon-powder": { taste: "Sweet and warm", when: "In batters, milk and rice puddings" },
  "garam-masala": { taste: "Warm and aromatic", when: "Near the end, off the heat" },
  "chai-masala": { taste: "Cardamom led and gently spiced", when: "Simmered with the tea leaves before the milk goes in" },
  "chaat-masala": { taste: "Salty, sour and sharp", when: "Sprinkled over food at the table" },
  "biryani-masala": { taste: "Rich, warm and savoury", when: "In the marinade and between the layers" },
  "karahi-masala": { taste: "Savoury, built for tomatoes", when: "After the tomatoes have broken down" },
  "tikka-masala": { taste: "Smoky, tangy and hot", when: "In the yoghurt marinade, hours ahead" },
  "nihari-masala": { taste: "Deep and warm, with ginger and fennel", when: "Stirred in at the start of a slow cook" },
};

/** The order in which spices usually go into a pot. */
export const TIMELINE = [
  { title: "At the start", text: "Whole spices go into hot oil or ghee first: cumin, cloves, cardamom, cinnamon, bay leaf. They flavour the fat that everything else cooks in." },
  { title: "In the middle", text: "Ground spices follow the onions, ginger and garlic, with the tomatoes or a splash of water. Cooking them in a little liquid keeps them from scorching." },
  { title: "At the end", text: "Finishing blends such as garam masala, and fresh herbs, go in last or at the table, because their aroma fades quickly in a hot pot." },
];
