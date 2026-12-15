"use client";

import { useCallback, useEffect, useState } from "react";
import type { Category, Collection } from "@/data/catalog";
import type { ContentKey } from "@/data/content";
import type { Product } from "@/data/products";
import type { ShopSettings } from "@/data/settings";
import { api, type ApiResult } from "@/lib/api";
import type { CouponRule } from "@/lib/commerce/coupons";
import type { OrderStatus, PaymentStatus, ServerOrder } from "@/lib/commerce/orders";

/** What the admin sends for a product (the same shape the server checks). */
export interface ProductForm {
  slug?: string;
  name: string;
  local?: string;
  category: string;
  summary: string;
  description: string[];
  usage: string[];
  pairsWith: string[];
  ingredients: string;
  variants: { id: string; label: string; price: number; compareAt?: number | null; stock?: number | null }[];
  contents?: string[];
  heat?: number | null;
  isNew: boolean;
  pack?: "pouch" | "bottle" | null;
  images: { src: string; alt: string }[];
  wash?: string;
  published: boolean;
  sku?: string;
}

export type ProductRow = Product & { order?: number };
export type CategoryRow = Category & { order?: number };
export type CollectionRow = Collection & { order?: number };

export interface CouponRow extends CouponRule {
  usageLimit?: number;
  usageCount: number;
  expiresAt?: string;
  createdAt: string;
}
export interface CouponForm {
  code: string;
  label: string;
  type: CouponRule["type"];
  value: number;
  minSubtotal: number;
  maxDiscount?: number | null;
  active: boolean;
  usageLimit?: number | null;
  expiresAt?: string | null;
}

export interface ReviewRow {
  id: string;
  slug: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  status: "pending" | "approved" | "hidden";
  verified: boolean;
  createdAt: string;
}
export interface MessageRow {
  id: string;
  name: string;
  email: string;
  topic: "order" | "product" | "wholesale" | "other";
  order?: string;
  message: string;
  extra?: string;
  createdAt: string;
  status: "new" | "done";
}
export interface SubscriberRow {
  id: string;
  email: string;
  subscribedAt: string;
}
export interface SearchRow {
  id: string;
  term: string;
  count: number;
  noResults: number;
  lastResults: number;
  lastAt: string;
}
export interface SearchReport {
  days: number;
  rows: SearchRow[];
  totals: { searches: number; terms: number; noResults: number };
}
export interface ImportResult {
  products: { created: number; skipped: number; replaced: number };
  categories: { created: number; skipped: number };
  collections: { created: number; skipped: number };
  coupons: { created: number; skipped: number };
  content: { created: number; skipped: number };
  settingsCreated: boolean;
}
export interface PictureStatus {
  configured: boolean;
  trusted: boolean;
  total: number;
  onCloudinary: number;
  pending: number;
}
export interface PictureMoveResult {
  moved: number;
  remaining: number;
  total: number;
  failed: { path: string; reason: string }[];
}
export interface OverviewData {
  today: { orders: number; revenue: number };
  week: { orders: number; revenue: number };
  month: { orders: number; revenue: number };
  toHandle: number;
  daily: { date: string; orders: number; revenue: number }[];
  byStatus: Record<string, number>;
  topProducts: { slug: string; name: string; quantity: number; revenue: number }[];
  lowStock: { slug: string; name: string; size: string; stock: number }[];
  pendingReviews: number;
  newMessages: number;
  subscribers: number;
  recent: ServerOrder[];
  products: { total: number; hidden: number };
}

const enc = encodeURIComponent;

export const adminApi = {
  overview: () => api<{ overview: OverviewData }>("GET", "/api/admin/overview"),
  importStatus: () => api<{ imported: boolean; at?: string }>("GET", "/api/admin/import"),
  importStarter: (opts: { stock: number; overwrite: boolean }) => api<{ result: ImportResult }>("POST", "/api/admin/import", opts),
  pictureStatus: () => api<{ pictures: PictureStatus }>("GET", "/api/admin/import/pictures"),
  movePictures: (opts: { limit: number }) => api<{ result: PictureMoveResult }>("POST", "/api/admin/import/pictures", opts),
  products: () => api<{ products: ProductRow[] }>("GET", "/api/admin/products"),
  createProduct: (input: ProductForm) => api<{ product: ProductRow }>("POST", "/api/admin/products", input),
  updateProduct: (slug: string, input: ProductForm) => api<{ product: ProductRow }>("PUT", `/api/admin/products/${enc(slug)}`, input),
  patchProduct: (slug: string, change: { published?: boolean; variants?: { id: string; price?: number; stock?: number | null }[] }) => api<{ product: ProductRow }>("PATCH", `/api/admin/products/${enc(slug)}`, change),
  removeProduct: (slug: string) => api<{ deleted: true }>("DELETE", `/api/admin/products/${enc(slug)}`),
  categories: () => api<{ categories: CategoryRow[] }>("GET", "/api/admin/categories"),
  createCategory: (input: CategoryForm) => api<{ category: CategoryRow }>("POST", "/api/admin/categories", input),
  updateCategory: (id: string, input: CategoryForm) => api<{ category: CategoryRow }>("PUT", `/api/admin/categories/${enc(id)}`, input),
  moveCategory: (id: string, direction: "up" | "down") => api<{ categories: CategoryRow[] }>("PATCH", "/api/admin/categories", { id, direction }),
  removeCategory: (id: string) => api<{ deleted: true }>("DELETE", `/api/admin/categories/${enc(id)}`),
  collections: () => api<{ collections: CollectionRow[] }>("GET", "/api/admin/collections"),
  createCollection: (input: CollectionForm) => api<{ collection: CollectionRow }>("POST", "/api/admin/collections", input),
  updateCollection: (slug: string, input: CollectionForm) => api<{ collection: CollectionRow }>("PUT", `/api/admin/collections/${enc(slug)}`, input),
  moveCollection: (slug: string, direction: "up" | "down") => api<{ collections: CollectionRow[] }>("PATCH", "/api/admin/collections", { slug, direction }),
  removeCollection: (slug: string) => api<{ deleted: true }>("DELETE", `/api/admin/collections/${enc(slug)}`),
  orders: () => api<{ orders: ServerOrder[] }>("GET", "/api/admin/orders"),
  updateOrder: (id: string, patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; note?: string }) => api<{ order: ServerOrder }>("PATCH", `/api/admin/orders/${enc(id)}`, patch),
  coupons: () => api<{ coupons: CouponRow[] }>("GET", "/api/admin/coupons"),
  createCoupon: (input: CouponForm) => api<{ coupon: CouponRow }>("POST", "/api/admin/coupons", input),
  updateCoupon: (code: string, patch: Partial<Omit<CouponForm, "code">>) => api<{ coupon: CouponRow }>("PATCH", `/api/admin/coupons/${enc(code)}`, patch),
  removeCoupon: (code: string) => api<{ deleted: true }>("DELETE", `/api/admin/coupons/${enc(code)}`),
  reviews: () => api<{ reviews: ReviewRow[] }>("GET", "/api/admin/reviews"),
  setReviewStatus: (id: string, status: ReviewRow["status"]) => api<{ review: ReviewRow }>("PATCH", `/api/admin/reviews/${enc(id)}`, { status }),
  removeReview: (id: string) => api<{ deleted: true }>("DELETE", `/api/admin/reviews/${enc(id)}`),
  messages: () => api<{ messages: MessageRow[] }>("GET", "/api/admin/messages"),
  setMessageStatus: (id: string, status: "new" | "done") => api<{ message: MessageRow }>("PATCH", `/api/admin/messages/${enc(id)}`, { status }),
  removeMessage: (id: string) => api<{ deleted: true }>("DELETE", `/api/admin/messages/${enc(id)}`),
  subscribers: () => api<{ subscribers: SubscriberRow[] }>("GET", "/api/admin/subscribers"),
  removeSubscriber: (id: string) => api<{ deleted: true }>("DELETE", `/api/admin/subscribers/${enc(id)}`),
  searches: (days: number) => api<{ report: SearchReport }>("GET", `/api/admin/searches?days=${days}`),
  removeSearch: (id: string) => api<{ deleted: true }>("DELETE", `/api/admin/searches/${enc(id)}`),
  clearSearches: () => api<{ removed: number }>("DELETE", "/api/admin/searches"),
  settings: () => api<{ settings: ShopSettings }>("GET", "/api/admin/settings"),
  saveSettings: (change: Partial<ShopSettings>) => api<{ settings: ShopSettings }>("PATCH", "/api/admin/settings", change),
  savedContent: () => api<{ saved: Partial<Record<ContentKey, { value: unknown; updatedAt: string }>> }>("GET", "/api/admin/content"),
  saveContent: (key: ContentKey, value: unknown) => api<{ saved: true }>("PUT", `/api/admin/content/${enc(key)}`, { value }),
  resetContent: (key: ContentKey) => api<{ reset: true }>("DELETE", `/api/admin/content/${enc(key)}`),
  signOut: () => api("DELETE", "/api/admin/session"),
};

export interface CategoryForm {
  id?: string;
  name: string;
  short: string;
  intro: string;
  image: string;
  wash: string;
  hidden: boolean;
}
export interface CollectionForm {
  slug?: string;
  name: string;
  summary: string;
  intro: string;
  products: string[];
  image: string;
  wash: string;
  hidden: boolean;
}

/** Uploads one picture (already shrunk in the browser) and returns the address it can be shown from. */
export async function uploadPhoto(file: Blob, name = "photo"): Promise<ApiResult<{ url: string }>> {
  try {
    const form = new FormData();
    form.append("file", file, name);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form, credentials: "same-origin" });
    const json = (await res.json().catch(() => null)) as { url?: string; error?: { message?: string } } | null;
    if (res.ok && json?.url) return { ok: true, data: { url: json.url } };
    return { ok: false, status: res.status, error: json?.error?.message ?? "The upload did not work. Please try again." };
  } catch {
    return { ok: false, status: 0, error: "We could not reach the server. Check your connection and try again." };
  }
}

/** Shrinks a picture before it is uploaded: at most 1600 px on the long side, saved as WebP. Phone photos are often 5 to 10 MB. */
export async function shrinkPicture(file: File, maxSide = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot prepare pictures.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
  if (!blob) throw new Error("This browser could not prepare that picture.");
  return blob;
}

type LoadState<T> = { status: "loading" } | { status: "error"; error: string } | { status: "ready"; data: T };

/** Loads something from the admin API when the screen opens and lets the screen refresh or edit it in place. */
export function useAdminResource<T>(load: () => Promise<ApiResult<T>>) {
  const [state, setState] = useState<LoadState<T>>({ status: "loading" });
  const reload = useCallback(async () => {
    const res = await load();
    setState(res.ok ? { status: "ready", data: res.data } : { status: "error", error: res.error });
  }, [load]);
  useEffect(() => {
    let alive = true;
    void load().then((res) => {
      if (alive) setState(res.ok ? { status: "ready", data: res.data } : { status: "error", error: res.error });
    });
    return () => {
      alive = false;
    };
  }, [load]);
  const mutate = useCallback((fn: (data: T) => T) => setState((s) => (s.status === "ready" ? { status: "ready", data: fn(s.data) } : s)), []);
  return { state, reload, mutate };
}
