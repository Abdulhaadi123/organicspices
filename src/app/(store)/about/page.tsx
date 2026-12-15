import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CATEGORIES } from "@/data/catalog";
import { CONTENT } from "@/data/content";
import { fillTokens } from "@/lib/richtext";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "About us", description: "What Organic Spices sells, from spices to the everyday pantry, and how ordering works." };

const STEP_IMAGES = ["/categories/pulses.webp", "/products/green-cardamom.webp", "/products/whole-spice-set.webp"];

export default async function AboutPage() {
  await ensureShop();
  return (
    <>
      <div className="bg-stone">
        <div className="page grid items-center gap-8 py-10 md:grid-cols-2">
          <div>
            <h1 className="h-page">{fillTokens(CONTENT.about.title)}</h1>
            <p className="mt-4 max-w-[48ch] text-ink/80">{fillTokens(CONTENT.about.intro)}</p>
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
          {CONTENT.about.steps.map((s, i) => (
            <li key={i}>
              <div className="tile relative aspect-[4/3]">
                <Image src={STEP_IMAGES[i]} alt="" fill sizes="(min-width: 768px) 24rem, 100vw" className={STEP_IMAGES[i].startsWith("/products/") ? "object-contain" : "object-cover"} />
              </div>
              <h3 className="h-sub mt-3">{fillTokens(s.title)}</h3>
              <p className="mt-1 text-muted">{fillTokens(s.text)}</p>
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
          {CONTENT.about.principles.map((p, i) => (
            <li key={i} className="border-t-2 border-ink pt-4">
              <h3 className="h-sub">{fillTokens(p.title)}</h3>
              <p className="mt-2 text-muted">{fillTokens(p.text)}</p>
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
