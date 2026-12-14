"use client";

/**
 * The four shelves as a list of large names. On a wide screen the picture beside it follows the row you point at,
 * wiping in from below; on a phone every row carries its own small picture.
 */
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES, inCategory } from "@/data/catalog";
import { cn } from "@/lib/cn";

export function CategoryGrid() {
  const [view, setView] = useState({ now: 0, before: -1 });
  const show = (i: number) => setView((v) => (v.now === i ? v : { now: i, before: v.now }));

  return (
    <section className="section" aria-labelledby="categories-title">
      <div className="page">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 lg:mb-9">
          <h2 id="categories-title" className="h-sub">
            Shop by category
          </h2>
          <Link href="/shop" className="link shrink-0">
            All products
          </Link>
        </div>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-[clamp(2rem,5vw,5.5rem)]">
          <ul className="border-t border-ink/20">
            {CATEGORIES.map((c, i) => (
              <li key={c.id} className="border-b border-ink/20">
                <Link href={`/category/${c.id}`} onPointerEnter={() => show(i)} onFocus={() => show(i)} className="group flex items-center gap-4 py-4 sm:gap-6 lg:py-7">
                  <span className="photo relative h-[4.5rem] w-[4.5rem] shrink-0 sm:h-24 sm:w-24 lg:hidden">
                    <Image src={c.image} alt="" fill sizes="6rem" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[clamp(2.05rem,8.6vw,3.6rem)] font-extrabold leading-[0.96] tracking-[-0.035em] transition-colors duration-300 group-hover:text-chilli group-focus-visible:text-chilli lg:text-[clamp(3.4rem,6.3vw,6.1rem)]">{c.name}</span>
                    <span className="mt-1.5 block text-sm leading-snug text-muted lg:hidden">
                      {c.short}. {inCategory(c.id).length} products
                    </span>
                  </span>
                  <span className="hidden max-w-[11rem] text-right text-sm leading-snug lg:block">
                    {c.short}
                    <span className="tnum mt-0.5 block text-muted">{inCategory(c.id).length} products</span>
                  </span>
                  <ArrowUpRight className="h-6 w-6 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 motion-reduce:transition-none sm:h-7 sm:w-7" strokeWidth={1.8} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="photo relative hidden min-h-[26rem] lg:block" aria-hidden="true">
            {CATEGORIES.map((c, i) => (
              <Image
                key={c.id}
                src={c.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 34rem, 1px"
                className={cn("object-cover [transition-property:clip-path] ease-out-expo motion-reduce:transition-none", i === view.now ? "z-20 duration-700 [clip-path:inset(0)]" : i === view.before ? "z-10 duration-0 [clip-path:inset(0)]" : "z-0 duration-0 [clip-path:inset(100%_0_0_0)]")}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
