"use client";

/** Size, quantity, price and the add buttons. Used on the product page and in quick view. */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GitCompareArrows, Heart, Share2 } from "lucide-react";
import { defaultVariant, getVariant, inStock, type Product } from "@/data/products";
import { BRAND } from "@/data/brand";
import { formatPKR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { Price } from "@/components/ui/Price";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { useAddToBag, useCompare, useWishlist } from "./useActions";

export function BuyBox({ product, compact, onAdded }: { product: Product; compact?: boolean; onAdded?: () => void }) {
  const [size, setSize] = useState<string>(defaultVariant(product).id);
  const [quantity, setQuantity] = useState(1);
  const add = useAddToBag();
  const router = useRouter();
  const wish = useWishlist(product);
  const compare = useCompare(product);
  const toast = useUIStore((s) => s.toast);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const variant = getVariant(product, size) ?? defaultVariant(product);
  const out = !inStock(variant);
  const few = !out && variant.stock !== undefined && variant.stock <= BRAND.lowStock;

  const share = async () => {
    const url = `${window.location.origin}/product/${product.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Link copied");
      }
    } catch {
      /* the person closed the share sheet, or the browser refused the clipboard */
    }
  };

  return (
    <div>
      <p className="text-2xl">
        <Price amount={variant.price} compareAt={variant.compareAt} />
      </p>
      <p className="mt-1 text-sm text-muted">Free standard delivery on orders of {formatPKR(BRAND.delivery.freeFrom)} or more.</p>

      <fieldset className="mt-5">
        <legend className="label">{variant.id === "set" ? "Includes" : "Size"}</legend>
        <div className="flex flex-wrap gap-2">
          {product.variants.map((v) => (
            <label key={v.id} className={cn("cursor-pointer rounded-lg border-[1.5px] px-4 py-2.5 text-sm font-semibold has-focus-visible:outline-3 has-focus-visible:outline-haldi", v.id === size ? "border-ink bg-ink/5" : "border-[#cfc8bd]")}>
              <input type="radio" name={`size-${product.slug}`} value={v.id} checked={v.id === size} onChange={() => setSize(v.id)} className="sr-only" />
              {v.label}
              <span className="tnum block text-xs font-normal text-muted">{inStock(v) ? formatPKR(v.price) : "Sold out"}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {(out || few) && (
        <p role="status" className={cn("mt-3 text-sm font-semibold", out ? "text-chilli-deep" : "text-muted")}>
          {out ? "This size is sold out." : `Only ${variant.stock} left.`}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <QtyStepper value={quantity} onChange={setQuantity} name={product.name} />
        <button
          type="button"
          className="btn btn-primary min-w-44 flex-1"
          disabled={out}
          onClick={() => {
            add(product.slug, variant.id, quantity);
            onAdded?.();
          }}
        >
          {out ? "Sold out" : "Add to bag"}
        </button>
      </div>
      <button
        type="button"
        className="btn btn-secondary mt-3 w-full"
        disabled={out}
        onClick={() => {
          add(product.slug, variant.id, quantity, false);
          setDrawerOpen(false);
          onAdded?.();
          router.push("/checkout");
        }}
      >
        Buy now
      </button>

      {!compact && (
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <button type="button" className="inline-flex items-center gap-2 py-1" onClick={wish.toggle} aria-pressed={wish.saved}>
            <Heart className={cn("h-4 w-4", wish.saved && "fill-chilli text-chilli")} aria-hidden="true" />
            {wish.saved ? "Saved to wishlist" : "Save to wishlist"}
          </button>
          <button type="button" className="inline-flex items-center gap-2 py-1" onClick={compare.toggle} aria-pressed={compare.chosen}>
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
            {compare.chosen ? "In comparison" : "Compare"}
          </button>
          <button type="button" className="inline-flex items-center gap-2 py-1" onClick={share}>
            <Share2 className="h-4 w-4" aria-hidden="true" />
            Share
          </button>
        </div>
      )}
    </div>
  );
}
