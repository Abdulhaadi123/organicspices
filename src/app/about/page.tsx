import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CATEGORIES } from "@/data/catalog";

export const metadata: Metadata = { title: "About us", description: "What Organic Spices sells and how ordering works." };

const STEPS = [
  { title: "Choose whole or ground", text: "Whole spices for longer keeping, powders for speed, blends when you want the same result each time.", image: "/categories/whole.webp" },
  { title: "Packed in glass", text: "Each spice comes in a clear jar with a sealing lid, so you can see what you have and how much is left.", image: "/products/green-cardamom.webp" },
  { title: "Pay on delivery", text: "Order online without a card. Pay the rider in cash once the parcel is in your hands.", image: "/products/whole-spice-set.webp" },
];

export default function AboutPage() {
  return (
    <>
      <div className="bg-stone">
        <div className="page grid items-center gap-8 py-10 md:grid-cols-2">
          <div>
            <h1 className="h-page">A spice shelf you can order online</h1>
            <p className="mt-4 max-w-[48ch] text-ink/80">Organic Spices brings together the seeds, pods, powders and blends used in home cooking, sold in sizes that suit a household and presented clearly: what is inside, how to use it and how to keep it.</p>
            <Link href="/shop" className="btn btn-primary mt-6">
              Shop all spices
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
      </div>
    </>
  );
}
