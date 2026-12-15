import "server-only";
import * as z from "zod";
import { db, rowsOf, valueOf } from "./db";
import { ApiError } from "./http";
import type { ProductDoc } from "./product-admin";
import { revalidateShop } from "./shop";

export type ReviewStatus = "pending" | "approved" | "hidden";

/** A customer's review (`reviews/{id}`). It waits for the shop owner's approval before anyone sees it. */
export interface ReviewDoc {
  id: string;
  slug: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  status: ReviewStatus;
  /** the reviewer has a delivered order that includes this product (matched by the email they gave) */
  verified: boolean;
  createdAt: string;
}

/** What the shop shows for an approved review. */
export interface PublicReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  date: string;
}

const reviews = () => db().collection("reviews");

export const reviewInputSchema = z.object({
  slug: z.string().min(1).max(80),
  rating: z.number().int().min(1, "Please choose a star rating.").max(5),
  name: z.string().trim().min(2, "Please add your name.").max(60),
  email: z.string().trim().toLowerCase().max(160).optional().refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email address, or leave it empty."),
  city: z.string().trim().max(40).optional().transform((v) => v || ""),
  title: z.string().trim().max(80).optional().transform((v) => v || "My review"),
  body: z.string().trim().min(10, "Please write a sentence or two about the product.").max(1500),
  /** bots fill this hidden field, people never see it */
  website: z.string().max(200).optional(),
});
export type ReviewInput = z.infer<typeof reviewInputSchema>;

const publicOf = (r: ReviewDoc): PublicReview => ({ id: r.id, author: r.author, city: r.city, rating: r.rating, title: r.title, body: r.body, verified: r.verified, date: r.createdAt.slice(0, 10) });

/** The approved reviews of one product, newest first. */
export async function approvedReviews(slug: string): Promise<PublicReview[]> {
  const snap = await reviews().where("slug", "==", slug).where("status", "==", "approved").limit(100).get();
  return rowsOf<ReviewDoc>(snap).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(publicOf);
}

/** Does this email have a delivered order that includes the product? (Reviews from buyers carry a "verified buyer" label.) */
async function boughtIt(email: string, slug: string): Promise<boolean> {
  const snap = await db().collection("orders").where("emailKey", "==", email.toLowerCase()).limit(100).get();
  return rowsOf<{ status: string; items: { slug: string }[] }>(snap).some((o) => o.status === "delivered" && o.items.some((i) => i.slug === slug));
}

export async function submitReview(input: ReviewInput): Promise<void> {
  if (input.website) return; // a bot: look successful, store nothing
  if (!(await db().collection("products").doc(input.slug).get()).exists) throw new ApiError(404, "not-found", "We could not find that product.");
  const ref = reviews().doc();
  const now = new Date().toISOString();
  const doc: ReviewDoc = {
    id: ref.id,
    slug: input.slug,
    author: input.name,
    city: input.city,
    rating: input.rating,
    title: input.title,
    body: input.body,
    status: "pending",
    verified: input.email ? await boughtIt(input.email, input.slug) : false,
    createdAt: now,
  };
  await ref.set(doc as unknown as Record<string, unknown>);
}

/* ---------------------------------------------------------------- admin */

export async function adminListReviews(): Promise<ReviewDoc[]> {
  const snap = await reviews().orderBy("createdAt", "desc").limit(500).get();
  return rowsOf<ReviewDoc>(snap);
}

/** Works out a product's star rating and count from its approved reviews and saves them on the product. */
export async function recomputeRating(slug: string): Promise<void> {
  const ref = db().collection("products").doc(slug);
  const [product, approved] = await Promise.all([ref.get(), reviews().where("slug", "==", slug).where("status", "==", "approved").get()]);
  const doc = valueOf<ProductDoc>(product);
  if (!doc) return;
  const ratings = rowsOf<ReviewDoc>(approved).map((r) => r.rating);
  const count = ratings.length;
  const avg = count ? Math.round((ratings.reduce((a, b) => a + b, 0) / count) * 10) / 10 : 0;
  if (doc.rating?.avg === avg && doc.rating?.count === count) return;
  const next: ProductDoc = { ...doc, updatedAt: new Date().toISOString() };
  if (count) next.rating = { avg, count };
  else delete next.rating;
  await ref.set(next as unknown as Record<string, unknown>);
}

export async function setReviewStatus(id: string, status: ReviewStatus): Promise<ReviewDoc> {
  const ref = reviews().doc(id);
  const doc = valueOf<ReviewDoc>(await ref.get());
  if (!doc) throw new ApiError(404, "not-found", "That review no longer exists.");
  const next = { ...doc, status };
  await ref.set(next as unknown as Record<string, unknown>);
  await recomputeRating(doc.slug);
  revalidateShop();
  return next;
}

export async function deleteReview(id: string): Promise<void> {
  const ref = reviews().doc(id);
  const doc = valueOf<ReviewDoc>(await ref.get());
  if (!doc) throw new ApiError(404, "not-found", "That review no longer exists.");
  await ref.delete();
  await recomputeRating(doc.slug);
  revalidateShop();
}
