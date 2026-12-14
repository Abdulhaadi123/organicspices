"use client";

/** A row of products that scrolls sideways, with arrows for mouse users. */
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/data/products";
import { ProductCard } from "./ProductCard";

export function ProductRail({ products, label }: { products: Product[]; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="relative">
      <ul ref={ref} aria-label={label} className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 sm:gap-5">
        {products.map((p) => (
          <li key={p.slug} className="relative w-[62%] shrink-0 snap-start sm:w-[38%] md:w-[30%] lg:w-[calc((100%-3.75rem)/4)]">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
      {products.length > 4 && (
        <div className="mt-5 hidden justify-end gap-2 md:flex">
          <button type="button" className="icon-btn border border-line" onClick={() => move(-1)} aria-label={`Scroll ${label} back`}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" className="icon-btn border border-line" onClick={() => move(1)} aria-label={`Scroll ${label} forward`}>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
