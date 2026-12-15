"use client";

import Link from "next/link";
import { Eye, GitCompareArrows, Plus } from "lucide-react";
import { defaultVariant, inStock, onSale, soldOut, type Product } from "@/data/products";
import { cn } from "@/lib/cn";
import { useUIStore } from "@/store/useUIStore";
import { Price } from "@/components/ui/Price";
import { ProductImage } from "./ProductImage";
import { WishlistButton } from "./WishlistButton";
import { useAddToBag, useCompare } from "./useActions";

const SIZES = "(min-width: 1280px) 19rem, (min-width: 768px) 30vw, 48vw";

/** A product on the shelf: picture, name as printed on its jar, price and an add button for its standard size. */
export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const add = useAddToBag();
  const setQuickView = useUIStore((s) => s.setQuickView);
  const compare = useCompare(product);
  const variant = defaultVariant(product);
  const second = product.images[1];
  const out = soldOut(product);
  const addable = product.variants.find(inStock) ?? variant;

  return (
    <article className="group flex h-full flex-col">
      <div className="relative">
        <Link href={`/product/${product.slug}`} className="tile relative block aspect-[4/5]" tabIndex={-1} aria-hidden="true">
          <ProductImage picture={product.images[0]} sizes={SIZES} priority={priority} alt="" className={cn("transition-opacity duration-500", second && "group-hover:opacity-0")} />
          {second && <ProductImage picture={second} sizes={SIZES} alt="" className="opacity-0 transition-opacity duration-500 group-hover:opacity-100" />}
        </Link>
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5 text-xs font-bold">
          {onSale(product) && <span className="rounded bg-chilli px-2 py-1 text-white">Sale</span>}
          {product.isNew && <span className="rounded bg-ink px-2 py-1 text-white">New</span>}
          {out && <span className="rounded bg-white px-2 py-1 text-ink ring-1 ring-black/15">Sold out</span>}
        </div>
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-2">
          <WishlistButton product={product} />
          <button type="button" onClick={() => setQuickView(product.slug)} aria-label={`Quick view ${product.name}`} className="hidden h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-sm ring-1 ring-black/5 transition-opacity md:grid md:opacity-0 md:focus-visible:opacity-100 md:group-hover:opacity-100">
            <Eye className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.8} aria-hidden="true" />
          </button>
          <button type="button" onClick={compare.toggle} aria-pressed={compare.chosen} aria-label={`Compare ${product.name}`} className={cn("hidden h-10 w-10 place-items-center rounded-full shadow-sm ring-1 ring-black/5 transition-opacity md:grid md:focus-visible:opacity-100 md:group-hover:opacity-100", compare.chosen ? "bg-ink text-white" : "bg-white text-ink md:opacity-0")}>
            <GitCompareArrows className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="text-[1.02rem] font-bold leading-snug">
          <Link href={`/product/${product.slug}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        {product.local ? <p className="local text-muted">{product.local}</p> : <p className="line-clamp-2 text-sm leading-snug text-muted">{product.summary}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p className="min-w-0 leading-snug">
            <Price amount={variant.price} compareAt={variant.compareAt} />
            <span className="block text-sm text-muted">{variant.label}</span>
          </p>
          <button type="button" className="add-square" disabled={out} onClick={() => add(product.slug, addable.id)} aria-label={out ? `${product.name} is sold out` : `Add ${product.name}, ${addable.label}, to bag`}>
            <Plus className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, priority = 0, className }: { products: Product[]; priority?: number; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4", className)}>
      {products.map((p, i) => (
        <li key={p.slug}>
          <ProductCard product={p} priority={i < priority} />
        </li>
      ))}
    </ul>
  );
}
