"use client";

import { applyShopData, fromWire, type ShopWire } from "@/data/registry";

let applied = "";

/**
 * Pours the shop's saved data (products, shelves, settings, text) into this browser's copy of the catalogue before the
 * pages below it draw. It runs on the server too, because the server renders the pages' client components with their
 * own copy of the catalogue. Applying the same data twice is harmless, so it is simply skipped.
 */
export function ShopHydrator({ wire, version }: { wire: ShopWire; version: string }) {
  if (applied !== version) {
    applyShopData(fromWire(wire));
    applied = version;
  }
  return null;
}
