import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CATEGORIES } from "@/data/catalog";

export const metadata: Metadata = { title: "About us", description: "What Organic Spices sells, from spices to the everyday pantry, and how ordering works." };

const STEPS = [
  { title: "Choose your shelf", text: "Spices, dry fruits, daal, ghee and oils, rice and flour, tea and honey. Each product page lists what is inside and how to use it.", image: "/categories/pulses.webp" },
  { title: "Packed to keep", text: "Glass jars with a sealing lid for spices, nuts and daal, kraft bags for rice and flour, and glass bottles for oil.", image: "/products/green-cardamom.webp" },
  { title: "Pay on delivery", text: "Order online without a card. Pay the rider in cash once the parcel is in your hands.", image: "/products/whole-spice-set.webp" },
];

const PRINCIPLES = [
  { title: "Say what is inside", text: "Every product page lists the ingredients, the heat level and how the spice is normally used." },
  { title: "Sell sizes that get used", text: "Spices from 50 g so they are finished while the aroma is strong, and staples up to the family bag." },
  { title: "Explain, not only sell", text: "The journal and the spice guide cover how to choose, store and cook with what you buy." },
  { title: "Keep buying simple", text: "Cash on delivery, clear delivery charges and free delivery above a set amount." },
];

export default function AboutPage() {
  return (
    <>
      <div className="bg-stone">
        <div className="page grid items-center gap-8 py-10 md:grid-cols-2">
          <div>
            <h1 className="h-page">A grocery shelf you can order online</h1>
            <p className="mt-4 max-w-[48ch] text-ink/80">Organic Spices brings together the spices, daal, dry fruits, ghee, rice and flour used in home cooking, sold in sizes that suit a household and presented clearly: what is inside, how to use it and how to keep it.</p>
            <Link href="/shop" className="btn btn-primary mt-6">
              Shop all products
            </Link>
          </div>
          <div className="fade-edges relative mx-auto aspect-[4/5] w-full max-w-[26rem]">
            <Image src="/categories/blends.webp" alt="Garam masala surrounded by whole spices" fill preload sizes="(min-width: 768px) 26rem, 100vw" className="object-cover" />
          </div>
        </div>
      </div>
      <div className="page section">
        <Breadcrumbs trail={[{ label: "About us" }]} />
        <h2 className="h-section mt-4">How the shop works</h2>
        <ul className="mt-6 grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.title}>
              <div className="tile relative aspect-[4/3]">
                <Image src={s.image} alt="" fill sizes="(min-width: 768px) 24rem, 100vw" className={s.image.startsWith("/products/") ? "object-contain" : "object-cover"} />
              </div>
              <h3 className="h-sub mt-3">{s.title}</h3>
              <p className="mt-1 text-muted">{s.text}</p>
            </li>
          ))}
        </ul>
        <h2 className="h-section mt-14">What we sell</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((c) => (
            <li key={c.id} className="panel p-5">
              <Link href={`/category/${c.id}`} className="h-sub hover:underline">
                {c.name}
              </Link>
              <p className="mt-1 text-muted">{c.intro}</p>
            </li>
          ))}
        </ul>
        <h2 className="h-section mt-14">What we care about</h2>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((p) => (
            <li key={p.title} className="border-t-2 border-ink pt-4">
              <h3 className="h-sub">{p.title}</h3>
              <p className="mt-2 text-muted">{p.text}</p>
            </li>
          ))}
        </ul>
        <div className="tile mt-14 flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
          <div>
            <h2 className="h-sub">New to cooking with spices?</h2>
            <p className="mt-1 text-muted">Start with the guide to buying whole or ground, then look up any spice by name.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/journal/whole-or-ground" className="btn btn-secondary">
              Whole or ground
            </Link>
            <Link href="/guide" className="btn btn-dark">
              Spice guide
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
