/** The rendered animations. Frames live in public/seq/<name>/, written by render/finish.py. */
export const SEQUENCES = {
  pour: { frames: 40, width: 900, height: 900, alt: "A hammered brass pail tips and pours whole spices into a brass dish" },
  spoon: { frames: 32, width: 900, height: 900, alt: "A brass spoon lifts ground turmeric and lets it fall back onto the heap" },
  chai: { frames: 32, width: 900, height: 900, alt: "Cinnamon, cardamom, cloves and star anise fall around a clay cup of tea" },
  jar: { frames: 36, width: 900, height: 900, alt: "Green cardamom pods fill a glass jar and a brass lid seals it" },
} as const;

export type SequenceName = keyof typeof SEQUENCES;

export const frameSrc = (name: SequenceName, index: number) => `/seq/${name}/${String(index).padStart(3, "0")}.webp`;
