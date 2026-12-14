/** The films that play on the home page. Rendered in Blender and written to public/film/ by render/film.py. */
export const FILMS = {
  pour: { width: 720, height: 720, alt: "A hammered brass pail tips and pours whole spices into a brass dish" },
  spoon: { width: 720, height: 720, alt: "A brass spoon lifts ground turmeric and lets it fall back onto the heap" },
  chai: { width: 720, height: 720, alt: "Cinnamon, cardamom, cloves and star anise fall around a clay cup of tea" },
  jar: { width: 720, height: 720, alt: "Green cardamom pods fill a glass jar and a brass lid seals it" },
  scoop: { width: 720, height: 720, alt: "A brass scoop lifts almonds from a heap beside piles of cashews and pistachios, then tips them back" },
  tip: { width: 720, height: 720, alt: "A glass jar of red lentils tips over and pours them into a brass dish" },
  stream: { width: 720, height: 720, alt: "A brass spoon lifts set ghee from a bowl and pours a thin golden stream into a hot pan" },
} as const;

export type FilmName = keyof typeof FILMS;

export const filmSrc = (name: FilmName) => `/film/${name}.mp4`;
/** the first picture of the film, shown until it plays */
export const filmPoster = (name: FilmName) => `/film/${name}.webp`;
/** the picture that tells the most, for people who ask their device for less motion */
export const filmStill = (name: FilmName) => `/film/${name}-still.webp`;
