"use client";

import { Heart } from "lucide-react";
import type { Product } from "@/data/products";
import { cn } from "@/lib/cn";
import { useWishlist } from "./useActions";

export function WishlistButton({ product, className }: { product: Product; className?: string }) {
  const { saved, toggle } = useWishlist(product);
  return (
    <button type="button" onClick={toggle} aria-pressed={saved} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} className={cn("grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-sm ring-1 ring-black/5 transition-transform hover:scale-105", className)}>
      <Heart className={cn("h-[1.15rem] w-[1.15rem]", saved && "fill-chilli text-chilli")} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}
