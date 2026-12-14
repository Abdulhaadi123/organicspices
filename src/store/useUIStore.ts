"use client";

import { create } from "zustand";

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; href?: string; run?: () => void };
}

interface UIState {
  menuOpen: boolean;
  searchOpen: boolean;
  quickView: string | null;
  toasts: Toast[];
  setMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setQuickView: (slug: string | null) => void;
  toast: (message: string, action?: Toast["action"]) => void;
  dismiss: (id: number) => void;
}

let next = 1;

export const useUIStore = create<UIState>()((set) => ({
  menuOpen: false,
  searchOpen: false,
  quickView: null,
  toasts: [],
  setMenuOpen: (menuOpen) => set({ menuOpen, searchOpen: false }),
  setSearchOpen: (searchOpen) => set({ searchOpen, menuOpen: false }),
  setQuickView: (quickView) => set({ quickView }),
  toast: (message, action) => set((s) => ({ toasts: [...s.toasts.slice(-2), { id: next++, message, action }] })),
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
