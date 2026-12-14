"use client";

/** A row of round bowl photographs to scroll sideways: the spice from above, its name and price, and a button to add it. */
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useAddToBag } from "@/components/product/useActions";
import { defaultVariant, type Product } from "@/data/products";
import { formatPKR } from "@/lib/format";

export function BowlRail({ products, label }: { products: Product[]; label: string }) {
  const list = useRef<HTMLUListElement>(null);
  const add = useAddToBag();
  const move = (dir: 1 | -1) => list.current?.scrollBy({ left: dir * list.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div>
      <ul ref={list} aria-label={label} className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-4 lg:gap-7 lg:pb-10">
        {products.map((p) => {
          const size = defaultVariant(p);
          const picture = p.images.find((i) => i.src.includes("-bowl")) ?? p.images[0];
          return (
            <li key={p.slug} className="relative w-[64%] shrink-0 snap-start sm:w-[36%] md:w-[29%] lg:w-[calc((100%-4*1.75rem)/5)] lg:[&:nth-child(even)]:mt-12">
              <div className="relative">
                <Link href={`/product/${p.slug}`} aria-label={p.name} tabIndex={-1} className="group block">
                  <span className="relative block aspect-square overflow-hidden rounded-full bg-stone">
                    <Image src={picture.src} alt="" fill sizes="(min-width: 1024px) 17rem, 64vw" className="scale-[1.22] object-cover transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.3] motion-reduce:transition-none" />
                  </span>
                </Link>
                <button type="button" onClick={() => add(p.slug, size.id)} aria-label={`Add ${p.name} to bag`} className="absolute bottom-[3%] right-[3%] grid h-12 w-12 place-items-center rounded-full bg-chilli text-white shadow-[0_8px_20px_-6px_rgb(40_20_5/0.55)] ring-4 ring-paper transition-colors hover:bg-chilli-deep">
                  <Plus className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
                </button>
              </div>
              <Link href={`/product/${p.slug}`} className="mt-4 block px-1 hover:text-chilli">
                <span className="block font-display text-[1.12rem] font-bold leading-tight">{p.name}</span>
                {p.local && <span className="local block text-muted">{p.local}</span>}
                <span className="tnum mt-1 block text-[0.95rem]">
                  {formatPKR(size.price)} <span className="text-muted">for {size.label}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="hidden justify-end gap-2 md:flex">
        <button type="button" className="icon-btn border border-line" onClick={() => move(-1)} aria-label={`Scroll ${label} back`}>
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" className="icon-btn border border-line" onClick={() => move(1)} aria-label={`Scroll ${label} forward`}>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
