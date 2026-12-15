import "server-only";
import { createHash } from "node:crypto";
import * as z from "zod";
import { toCsv } from "./csv";
import { db, rowsOf, valueOf } from "./db";
import { ApiError } from "./http";

/** The mailing list (`newsletter/{hash of the address}`) and the messages from the contact and bulk order forms (`messages/{id}`). */

const hash = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 32);

/* ------------------------------------------------------------ newsletter */

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().max(160).pipe(z.email("Please enter a valid email address.")),
  /** bots fill this hidden field, people never see it */
  website: z.string().max(200).optional(),
});

export interface SubscriberDoc {
  email: string;
  subscribedAt: string;
}

export async function subscribe(email: string): Promise<void> {
  const ref = db().collection("newsletter").doc(hash(email));
  // signing up twice keeps the first date
  await db().runTransaction(async (tx) => {
    if ((await tx.get(ref)).exists) return;
    tx.create(ref, { email: email.trim().toLowerCase(), subscribedAt: new Date().toISOString() } satisfies SubscriberDoc);
  });
}

export async function listSubscribers(): Promise<(SubscriberDoc & { id: string })[]> {
  const snap = await db().collection("newsletter").orderBy("subscribedAt", "desc").limit(5000).get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as unknown as SubscriberDoc) }));
}

export async function removeSubscriber(id: string): Promise<void> {
  const ref = db().collection("newsletter").doc(id);
  if (!(await ref.get()).exists) throw new ApiError(404, "not-found", "That address is not on the list.");
  await ref.delete();
}

/** A spreadsheet-friendly list for the shop owner (opens in Excel and Google Sheets). */
export function subscribersCsv(list: SubscriberDoc[]): string {
  return toCsv(["email", "subscribed"], list.map((s) => [s.email, s.subscribedAt.slice(0, 10)]));
}

/* --------------------------------------------------------------- messages */

export const TOPICS = ["order", "product", "wholesale", "other"] as const;
export const TOPIC_LABEL: Record<(typeof TOPICS)[number], string> = { order: "An order", product: "A product", wholesale: "Bulk or gifting", other: "Something else" };

export const messageSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.string().trim().toLowerCase().max(160).pipe(z.email("Enter a valid email address.")),
  topic: z.enum(TOPICS, "Choose a topic."),
  order: z.string().trim().max(24).optional().transform((v) => v || undefined),
  message: z.string().trim().min(10, "Tell us a little more, at least 10 characters.").max(2000),
  /** extra lines from the bulk order form (business, city, list) */
  extra: z.string().trim().max(2000).optional().transform((v) => v || undefined),
  website: z.string().max(200).optional(),
});
export type MessageInput = z.infer<typeof messageSchema>;

export interface MessageDoc {
  id: string;
  name: string;
  email: string;
  topic: (typeof TOPICS)[number];
  order?: string;
  message: string;
  extra?: string;
  createdAt: string;
  status: "new" | "done";
}

export async function saveMessage(input: MessageInput): Promise<MessageDoc> {
  const ref = db().collection("messages").doc();
  const doc: MessageDoc = { id: ref.id, name: input.name, email: input.email, topic: input.topic, message: input.message, createdAt: new Date().toISOString(), status: "new", ...(input.order ? { order: input.order } : {}), ...(input.extra ? { extra: input.extra } : {}) };
  await ref.set(doc as unknown as Record<string, unknown>);
  return doc;
}

export async function listMessages(): Promise<MessageDoc[]> {
  const snap = await db().collection("messages").orderBy("createdAt", "desc").limit(500).get();
  return rowsOf<MessageDoc>(snap);
}

export async function setMessageStatus(id: string, status: MessageDoc["status"]): Promise<MessageDoc> {
  const ref = db().collection("messages").doc(id);
  const doc = valueOf<MessageDoc>(await ref.get());
  if (!doc) throw new ApiError(404, "not-found", "That message no longer exists.");
  const next = { ...doc, status };
  await ref.set(next as unknown as Record<string, unknown>);
  return next;
}

export async function deleteMessage(id: string): Promise<void> {
  const ref = db().collection("messages").doc(id);
  if (!(await ref.get()).exists) throw new ApiError(404, "not-found", "That message no longer exists.");
  await ref.delete();
}
