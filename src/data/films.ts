/** The four films that play on the home page. Rendered in Blender and written to public/film/ by render/film.py. */
export const FILMS = {
  pour: { width: 720, height: 720, alt: "A hammered brass pail tips and pours whole spices into a brass dish" },
  spoon: { width: 720, height: 720, alt: "A brass spoon lifts ground turmeric and lets it fall back onto the heap" },
  chai: { width: 720, height: 720, alt: "Cinnamon, cardamom, cloves and star anise fall around a clay cup of tea" },
  jar: { width: 720, height: 720, alt: "Green cardamom pods fill a glass jar and a brass lid seals it" },
} as const;

export type FilmName = keyof typeof FILMS;

export const filmSrc = (name: FilmName) => `/film/${name}.mp4`;
/** the first picture of the film, shown until it plays */
export const filmPoster = (name: FilmName) => `/film/${name}.webp`;
/** the picture that tells the most, for people who ask their device for less motion */
export const filmStill = (name: FilmName) => `/film/${name}-still.webp`;
