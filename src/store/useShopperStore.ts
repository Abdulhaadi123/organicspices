"use client";

/**
 * Everything else the shopper keeps: wishlist, comparison, recently viewed, and (until there is a server) an account,
 * addresses and orders saved on this device only. Passwords are never stored.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Address, Order } from "@/lib/commerce/order";

export const COMPARE_LIMIT = 4;

export interface Profile {
  name: string;
  email: string;
  phone: string;
}

export interface SavedAddress extends Address {
  id: string;
  label: string;
}

interface ShopperState {
  wishlist: string[];
  compare: string[];
  recent: string[];
  profile: Profile | null;
  addresses: SavedAddress[];
  orders: Order[];
  toggleWish: (slug: string) => boolean;
  toggleCompare: (slug: string) => "added" | "removed" | "full";
  clearCompare: () => void;
  viewed: (slug: string) => void;
  signIn: (profile: Profile) => void;
  signOut: () => void;
  updateProfile: (profile: Profile) => void;
  saveAddress: (address: SavedAddress) => void;
  removeAddress: (id: string) => void;
  addOrder: (order: Order) => void;
}

/** Only the shape is checked here: the saved catalogue may not have arrived yet when this device's lists are read. */
const known = (slugs: unknown) => (Array.isArray(slugs) ? slugs.filter((s): s is string => typeof s === "string" && s.length < 100) : []);

export const useShopperStore = create<ShopperState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      compare: [],
      recent: [],
      profile: null,
      addresses: [],
      orders: [],
      toggleWish: (slug) => {
        const has = get().wishlist.includes(slug);
        set((s) => ({ wishlist: has ? s.wishlist.filter((x) => x !== slug) : [slug, ...s.wishlist] }));
        return !has;
      },
      toggleCompare: (slug) => {
        const { compare } = get();
        if (compare.includes(slug)) {
          set({ compare: compare.filter((x) => x !== slug) });
          return "removed";
        }
        if (compare.length >= COMPARE_LIMIT) return "full";
        set({ compare: [...compare, slug] });
        return "added";
      },
      clearCompare: () => set({ compare: [] }),
      viewed: (slug) => set((s) => ({ recent: [slug, ...s.recent.filter((x) => x !== slug)].slice(0, 10) })),
      signIn: (profile) => set({ profile }),
      signOut: () => set({ profile: null }),
      updateProfile: (profile) => set({ profile }),
      saveAddress: (address) => set((s) => ({ addresses: s.addresses.some((a) => a.id === address.id) ? s.addresses.map((a) => (a.id === address.id ? address : a)) : [...s.addresses, address] })),
      removeAddress: (id) => set((s) => ({ addresses: s.addresses.filter((a) => a.id !== id) })),
      addOrder: (order) => set((s) => ({ orders: [order, ...s.orders].slice(0, 20) })),
    }),
    {
      name: "organicspices-shopper",
      version: 1,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ShopperState>;
        return {
          ...current,
          wishlist: known(p.wishlist),
          compare: known(p.compare).slice(0, COMPARE_LIMIT),
          recent: known(p.recent),
          profile: p.profile && typeof p.profile.name === "string" ? p.profile : null,
          addresses: Array.isArray(p.addresses) ? p.addresses : [],
          orders: Array.isArray(p.orders) ? p.orders.filter((o) => o && Array.isArray(o.lines)) : [],
        };
      },
    }
  )
);
