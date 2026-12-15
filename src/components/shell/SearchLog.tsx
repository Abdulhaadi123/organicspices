"use client";

import { useEffect } from "react";
import { BRAND } from "@/data/brand";
import { api } from "@/lib/api";

/** Tells the shop what was searched for, so the owner can see which words found nothing. Nothing about the visitor is sent. */
export function SearchLog({ q, results }: { q: string; results: number }) {
  useEffect(() => {
    if (!BRAND.live || q.trim().length < 2) return;
    // a search page that is reloaded or revisited in the same visit is counted once
    const key = `os-searched:${q.toLowerCase()}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* private mode: count it anyway */
    }
    void api("POST", "/api/search-log", { q, results });
  }, [q, results]);
  return null;
}
