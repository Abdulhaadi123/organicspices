"use client";

import { useState } from "react";
import { Maximize2, X } from "lucide-react";
import type { Product } from "@/data/products";
import { cn } from "@/lib/cn";
import { Dialog } from "@/components/ui/Dialog";
import { ProductImage } from "./ProductImage";

export function ProductGallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const picture = product.images[index] ?? product.images[0];

  return (
    <div className="flex flex-col gap-3 sm:flex-row-reverse">
      <div className="tile relative aspect-[4/5] flex-1">
        <ProductImage key={picture.src} picture={picture} priority sizes="(min-width: 1024px) 36rem, 100vw" />
        <button type="button" onClick={() => setZoomed(true)} className="icon-btn absolute bottom-3 right-3 bg-white shadow-sm" aria-label="Enlarge picture">
          <Maximize2 className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <ul className="no-scrollbar flex gap-3 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-visible" aria-label="Product pictures">
        {product.images.slice(0, 6).map((img, i) => (
          <li key={img.src} className="w-16 shrink-0 sm:w-full">
            <button type="button" onClick={() => setIndex(i)} aria-label={`Show picture ${i + 1}: ${img.alt}`} aria-current={i === index} className={cn("relative block aspect-[4/5] w-full overflow-hidden rounded-lg bg-tile ring-offset-2", i === index && "ring-2 ring-ink")}>
              <ProductImage picture={img} sizes="80px" alt="" />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={zoomed} onClose={() => setZoomed(false)} kind="modal" label={picture.alt}>
        <div className="relative mx-auto aspect-[4/5] max-h-[calc(100dvh-2rem)] w-full max-w-[38rem]">
          <ProductImage picture={picture} sizes="100vw" />
          <button type="button" onClick={() => setZoomed(false)} className="icon-btn absolute right-3 top-3 bg-white" aria-label="Close picture">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </Dialog>
    </div>
  );
}
