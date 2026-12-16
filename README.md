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

## The admin and the database

The shop runs on its built-in products as it is. To manage everything from a screen, set up the database and the admin
sign in with [docs/BACKEND_SETUP.md](docs/BACKEND_SETUP.md). After that `/admin` can change:

- products, sizes, prices, stock, pictures, shelves and collections
- orders (confirm, pack, ship, deliver, cancel), coupons, reviews, messages, newsletter sign ups and search words
- the wording of the home page, About, Questions, Delivery, Returns, Privacy, Terms and the footer
- the shop's name, contact details, delivery charges and whether it is still in preview

One button, **Import everything** on the admin Overview, copies the built-in products, shelves, collections, coupons and
page wording into the database and moves all the catalogue pictures to Cloudinary. See
[docs/BACKEND_SETUP.md](docs/BACKEND_SETUP.md).

Without the settings, orders and account details are saved in the visitor's own browser and the forms do not send
anything. Customer sign up and sign in are still a local demo.

## Before you sell anything

These are samples and need your real details:

| What | Where |
| --- | --- |
| Shop name and description | `src/data/brand.ts` |
| Products, text and prices | Admin, Products (built-in list in `src/data/products.ts`) |
| Delivery charges and the free delivery amount | `src/data/brand.ts` |
| Delivery, returns, privacy and terms wording | Admin, Pages and text (built-in text in `src/data/content.ts`) |
| Journal articles and the spice guide | `src/data/journal.ts`, `src/data/guide.ts` (read every line against how you really cook and pack) |
| Common questions | Admin, Pages and text, Questions |
| Product pictures | `public/products/` (replace with photographs of your own jars) |

The journal does not make health claims. Customer reviews only show after you approve them in the admin, and only real
ones should ever be approved. Do not add health claims unless they are true and can be shown.

Only call a product "certified organic" if you hold the certificate. Preview mode is off by default. To hide the shop from
search engines and show preview notices again, switch on "Preview mode" in the admin under Settings.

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
