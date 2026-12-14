# Organic Spices

An online store for whole spices, ground spices, masala blends and gift sets.

The home page opens on a steel masala box seen from above on a stone table. Further down, four scenes play as you
scroll, one for each section: a brass pail pouring whole spices, a spoon of turmeric, spices falling around a cup of
chai, and cardamom filling a jar. All the pictures are 3D renders made by the scripts in `render/`.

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
- Categories, collections and a page for every product, with sizes, gallery and related products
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
- The strip at the top of the site says it is a preview.

## Before you sell anything

These are samples and need your real details:

| What | Where |
| --- | --- |
| Shop name and description | `src/data/brand.ts` |
| Products, text and prices | `src/data/products.ts` |
| Delivery charges and the free delivery amount | `src/data/brand.ts` |
| Delivery, returns, privacy and terms wording | `src/app/shipping`, `returns`, `privacy`, `terms` |
| Product pictures | `public/products/` (replace with photographs of your own jars) |

Only call a product "certified organic" if you hold the certificate. When everything is real and orders reach you, set
`preview: false` in `src/data/brand.ts` to remove the preview notices.

Copy `.env.example` to `.env.local` to set the public address of the site.

## Making the pictures again

The renders need Python 3.11, gcc and Blender as a Python module. Run `npm install` first, because the jar labels
use the site's fonts.

```bash
pip install bpy==5.0.1 pillow fonttools brotli
python render/run.py stills              # product and category photographs
python render/run.py anim pour spoon chai jar
python render/scene_table.py box wide tall
python render/finish.py                  # writes the WebP files into public/
```

Steps that have already been rendered are skipped. Delete a file in `render/out/` to render it again. On a computer
without a graphics card the whole set takes about two hours.

## Next stage

Admin panel, saved orders, stock and payments.
