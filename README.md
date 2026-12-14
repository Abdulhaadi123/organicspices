# Organic Spices

An online grocery store: whole and ground spices, masala blends, dry fruits and nuts, daal and pulses, ghee and oils,
rice and flour, tea, sugar and honey, and gift sets.

The home page opens on a steel masala box seen from above on a stone table. It holds still while you scroll and the
box turns. Further down, seven short films play by themselves on a loop, one for each section: a brass pail pouring
whole spices, a spoon of turmeric, a spoon lifting almonds, red lentils poured from a jar, a stream of ghee, spices
falling around a cup of chai, and cardamom filling a jar. They are silent and have no controls, and each one only runs
while it is on screen. All the pictures and films are 3D renders made by the
scripts in `render/`.

Built with Next.js, React, TypeScript, Tailwind CSS, GSAP, Lenis, zustand and zod. Fonts: Bricolage Grotesque,
Figtree and Instrument Serif.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

`npm run build` then `npm start` runs the production version. `npm run lint` and `npm run typecheck` check the code.

## What is in it

- Shop with filters (category, cooking, price, heat, offers), sorting and search by English or Urdu name
- 68 products on 9 shelves (spices, dry fruits, daal, ghee and oils, rice and flour, tea and honey, gift sets) and 10
  collections, with a page for every product. Prices are examples
- A journal with 9 recipes and guides (`src/data/journal.ts`), a spice guide that lists what each spice tastes like and
  when to add it (`src/data/guide.ts`), and a bulk and wholesale enquiry page
- Home page sections for favourites, a "which spices for my dish" finder, blends, gift sets, the journal and common questions
- Bag, checkout (cash on delivery), order confirmation and order tracking
- Wishlist, comparison, quick view and recently viewed
- Account pages: orders, addresses and details
- About, contact, questions, delivery, returns, privacy and terms
- Works from small phones to wide screens. With "reduce motion" turned on, the scenes show as still pictures.

## This is the front end only

There is no server or database yet.

- Orders and account details are saved in the visitor's own browser. Nothing is sent to anyone.
- Passwords are checked for length and then thrown away. They are never stored.
- The contact and newsletter forms do not send anything.
- The site has no preview banner. Orders are not sent anywhere yet, and the site stays hidden from search engines until `preview` is set to `false` in `src/data/brand.ts`.

## Before you sell anything

These are samples and need your real details:

| What | Where |
| --- | --- |
| Shop name and description | `src/data/brand.ts` |
| Products, text and prices | `src/data/products.ts` |
| Delivery charges and the free delivery amount | `src/data/brand.ts` |
| Delivery, returns, privacy and terms wording | `src/app/shipping`, `returns`, `privacy`, `terms` |
| Journal articles and the spice guide | `src/data/journal.ts`, `src/data/guide.ts` (read every line against how you really cook and pack) |
| Common questions | `src/data/faq.ts` |
| Product pictures | `public/products/` (replace with photographs of your own jars) |

The journal does not make health claims, and there are no customer reviews. Do not add either unless they are true and
can be shown.

Only call a product "certified organic" if you hold the certificate. When everything is real and orders reach you, set
`preview: false` in `src/data/brand.ts` to remove the preview notices.

Copy `.env.example` to `.env.local` to set the public address of the site.

## Making the pictures again

The renders need Python 3.11, gcc and Blender as a Python module. Run `npm install` first, because the jar labels
use the site's fonts.

```bash
pip install bpy==5.0.1 pillow fonttools brotli opencv-python-headless
python render/run.py stills              # product and category photographs
FILM=1 python render/run.py anim pour spoon chai jar   # 84 frames each, about 7 s a frame on two cores
python render/film.py                    # joins them into the looping videos in public/film/
python render/scene_table.py box wide tall
python render/finish.py                  # writes the WebP files into public/
```

Steps that have already been rendered are skipped. Delete a file in `render/out/` to render it again. On a computer
without a graphics card the whole set takes about two hours.

## Next stage

Admin panel, saved orders, stock and payments.
