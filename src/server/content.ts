import "server-only";
import { CONTENT_KEYS, validContent, type ContentKey } from "@/data/content";
import { db } from "./db";
import { ApiError } from "./http";
import { revalidateShop } from "./shop";

const col = () => db().collection("content");

/** The pages the owner has changed, by key, with when they were saved. */
export async function listSavedContent(): Promise<Partial<Record<ContentKey, { value: unknown; updatedAt: string }>>> {
  const out: Partial<Record<ContentKey, { value: unknown; updatedAt: string }>> = {};
  const snap = await col().get();
  for (const d of snap.docs) if ((CONTENT_KEYS as readonly string[]).includes(d.id)) out[d.id as ContentKey] = d.data() as unknown as { value: unknown; updatedAt: string };
  return out;
}

const known = (key: string): key is ContentKey => (CONTENT_KEYS as readonly string[]).includes(key);

export async function saveContent(key: string, value: unknown): Promise<void> {
  if (!known(key)) throw new ApiError(404, "not-found", "There is no such page.");
  if (!validContent(key, value)) throw new ApiError(422, "invalid", "Some of the text is empty or too long. Check each box and try again.");
  await col().doc(key).set({ value, updatedAt: new Date().toISOString() });
  revalidateShop();
}

/** Brings the built-in text back for one page. */
export async function resetContent(key: string): Promise<void> {
  if (!known(key)) throw new ApiError(404, "not-found", "There is no such page.");
  await col().doc(key).delete();
  revalidateShop();
}
