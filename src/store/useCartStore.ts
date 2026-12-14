"use client";

/** Adapted from the Baddie bag: the browser keeps only what and how many, never prices. */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MAX_QTY, isValidLine, lineKey, type CartLine } from "@/lib/commerce/pricing";

interface CartState {
  lines: CartLine[];
  drawerOpen: boolean;
  /** changes every time something is added, so the header can react */
  pulse: number;
  add: (slug: string, size: string, quantity?: number, open?: boolean) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  restore: (line: CartLine) => void;
  clear: () => void;
  setDrawerOpen: (open: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      drawerOpen: false,
      pulse: 0,
      add: (slug, size, quantity = 1, open = true) =>
        set((s) => {
          const key = lineKey({ slug, size });
          const existing = s.lines.find((l) => lineKey(l) === key);
          const next = Math.min(MAX_QTY, (existing?.quantity ?? 0) + quantity);
          return {
            drawerOpen: open || s.drawerOpen,
            pulse: s.pulse + 1,
            lines: existing ? s.lines.map((l) => (lineKey(l) === key ? { ...l, quantity: next } : l)) : [...s.lines, { slug, size, quantity: next }],
          };
        }),
      setQuantity: (key, quantity) =>
        set((s) => ({
          lines: s.lines.map((l) => (lineKey(l) === key ? { ...l, quantity: Math.max(1, Math.min(MAX_QTY, Math.floor(quantity) || 1)) } : l)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => lineKey(l) !== key) })),
      restore: (line) => set((s) => (s.lines.some((l) => lineKey(l) === lineKey(line)) ? s : { lines: [...s.lines, line] })),
      clear: () => set({ lines: [] }),
      setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
    }),
    {
      name: "organicspices-cart",
      version: 2,
      migrate: () => ({ lines: [] }),
      partialize: (s) => ({ lines: s.lines }),
      merge: (persisted, current) => {
        const lines = (persisted as Partial<CartState> | undefined)?.lines;
        return { ...current, lines: Array.isArray(lines) ? lines.filter(isValidLine) : [] };
      },
    }
  )
);
