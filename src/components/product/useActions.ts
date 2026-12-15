"use client";

/** Add to bag, save to wishlist and compare, with the same confirmation everywhere. */
import { useCallback } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { getProduct, getVariant, type Product } from "@/data/products";
import { useCartStore } from "@/store/useCartStore";
import { COMPARE_LIMIT, useShopperStore } from "@/store/useShopperStore";
import { useUIStore } from "@/store/useUIStore";

export function useWishlist(product: Product) {
  const hydrated = useHydrated();
  const saved = useShopperStore((s) => s.wishlist.includes(product.slug));
  const toggle = useShopperStore((s) => s.toggleWish);
  const toast = useUIStore((s) => s.toast);
  return {
    saved: hydrated && saved,
    toggle: () => {
      const added = toggle(product.slug);
      toast(added ? `${product.name} saved to your wishlist` : `${product.name} removed from your wishlist`, added ? { label: "View wishlist", href: "/wishlist" } : undefined);
    },
  };
}

export function useCompare(product: Product) {
  const hydrated = useHydrated();
  const chosen = useShopperStore((s) => s.compare.includes(product.slug));
  const toggle = useShopperStore((s) => s.toggleCompare);
  const toast = useUIStore((s) => s.toast);
  return {
    chosen: hydrated && chosen,
    toggle: () => {
      const result = toggle(product.slug);
      if (result === "full") toast(`You can compare ${COMPARE_LIMIT} products at a time`, { label: "View comparison", href: "/compare" });
      else toast(result === "added" ? `${product.name} added to comparison` : `${product.name} removed from comparison`, result === "added" ? { label: "Compare", href: "/compare" } : undefined);
    },
  };
}

/** Adds to the bag, unless the shop counts the stock of that size and there is not enough of it. */
export function useAddToBag() {
  const add = useCartStore((s) => s.add);
  return useCallback(
    (slug: string, size: string, quantity = 1, open = true) => {
      const product = getProduct(slug);
      const variant = product && getVariant(product, size);
      const toast = useUIStore.getState().toast;
      if (product && variant && variant.stock !== undefined) {
        const inBag = useCartStore.getState().lines.find((l) => l.slug === slug && l.size === size)?.quantity ?? 0;
        if (variant.stock <= 0) return toast(`${product.name}, ${variant.label} is sold out`);
        if (inBag + quantity > variant.stock) return toast(inBag >= variant.stock ? `You already have all ${variant.stock} in your bag` : `Only ${variant.stock} of ${product.name}, ${variant.label} in stock`);
      }
      add(slug, size, quantity, open);
    },
    [add],
  );
}
