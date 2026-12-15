"use client";

/** On phones, keeps the add button in reach once the main one has scrolled away. */
import { useEffect, useState } from "react";
import { defaultVariant, inStock, type Product } from "@/data/products";
import { formatPKR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useAddToBag } from "./useActions";

export function StickyBuyBar({ product }: { product: Product }) {
  const add = useAddToBag();
  const [show, setShow] = useState(false);
  const variant = defaultVariant(product);

  useEffect(() => {
    const buy = document.getElementById("buy");
    if (!buy) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(buy);
    return () => io.disconnect();
  }, []);

  return (
    <div className={cn("no-print fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white px-4 py-3 transition-transform duration-300 lg:hidden", !show && "invisible translate-y-full")}>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{product.name}</p>
        <p className="tnum text-sm text-muted">
          {formatPKR(variant.price)}, {variant.label}
        </p>
      </div>
      <button type="button" className="btn btn-primary" disabled={!inStock(variant)} onClick={() => add(product.slug, variant.id)}>
        {inStock(variant) ? "Add to bag" : "Sold out"}
      </button>
    </div>
  );
}
