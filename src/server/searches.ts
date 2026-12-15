import "server-only";
import { createHash } from "node:crypto";
import * as z from "zod";
import { toCsv } from "./csv";
import { db, valueOf } from "./db";
import { ApiError } from "./http";

/**
 * What visitors search for: `searches/{hash of the words}` holds the words, how many times they were searched, how many of
 * those searches found nothing, and a count per day. Nothing about the visitor is kept: no name, email, address, IP
 * address or browser details. Searches that look like personal details (an email address, a link, a long number such
 * as a phone or card number) are not saved at all.
 */

const searches = () => db().collection("searches");

export const MAX_TERM = 60;

export interface SearchDoc {
  term: string;
  count: number;
  noResults: number;
  lastResults: number;
  lastAt: string;
  /** per day, "2026-12-05": { n: searches, none: searches that found nothing } */
  daily: Record<string, { n: number; none: number }>;
}

/** The words as they are stored: lower case, one space between words. Null = do not save. */
export function normaliseTerm(raw: string): string | null {
  const term = raw
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'+-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (term.length < 2 || term.length > MAX_TERM) return null;
  if (!/[\p{L}\p{N}]/u.test(term)) return null;
  if (/@|https?:|www\.|\.(com|net|org|pk)\b/i.test(raw)) return null;
  if (/\d{6,}/.test(term.replace(/[\s-]/g, ""))) return null;
  return term;
}

const idFor = (term: string) => createHash("sha256").update(term).digest("hex").slice(0, 24);

export const searchLogSchema = z.object({ q: z.string().max(300), results: z.number().int().min(0).max(1_000_000) });

/** Counts one search. Returns false when the words were not worth (or not allowed to be) saved. */
export async function logSearch(raw: string, results: number): Promise<boolean> {
  const term = normaliseTerm(raw);
  if (!term) return false;
  const none = results === 0 ? 1 : 0;
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const ref = searches().doc(idFor(term));
  await db().runTransaction(async (tx) => {
    const cur = valueOf<SearchDoc>(await tx.get(ref));
    const daily = { ...(cur?.daily ?? {}) };
    daily[day] = { n: (daily[day]?.n ?? 0) + 1, none: (daily[day]?.none ?? 0) + none };
    // keep about three months of daily counts, so a popular word's record stays small
    for (const k of Object.keys(daily).sort().slice(0, -100)) delete daily[k];
    tx.set(ref, { term, count: (cur?.count ?? 0) + 1, noResults: (cur?.noResults ?? 0) + none, lastResults: results, lastAt: now.toISOString(), daily } satisfies SearchDoc);
  });
  return true;
}

/* ---------------------------------------------------------------- admin */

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

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

/** The most searched words. `days` = 7, 30 ... or 0 for all time. */
export async function searchReport(days: number): Promise<SearchReport> {
  const all = days <= 0;
  const snap = await searches().limit(5000).get();
  const docs = snap.docs.map((d) => ({ id: d.id, data: d.data() as unknown as SearchDoc }));
  const first = all ? "" : dayKey(new Date(Date.now() - (days - 1) * 86_400_000));
  const rows: SearchRow[] = [];
  for (const { id, data } of docs) {
    let count = 0;
    let noResults = 0;
    if (all) {
      count = data.count ?? 0;
      noResults = data.noResults ?? 0;
    } else {
      for (const [day, v] of Object.entries(data.daily ?? {})) {
        if (day >= first) {
          count += v.n ?? 0;
          noResults += v.none ?? 0;
        }
      }
    }
    if (count > 0) rows.push({ id, term: data.term, count, noResults, lastResults: data.lastResults ?? 0, lastAt: data.lastAt });
  }
  rows.sort((a, b) => b.count - a.count || (a.lastAt < b.lastAt ? 1 : -1));
  return {
    days: all ? 0 : days,
    rows: rows.slice(0, 300),
    totals: { searches: rows.reduce((n, r) => n + r.count, 0), terms: rows.length, noResults: rows.reduce((n, r) => n + r.noResults, 0) },
  };
}

export async function removeSearch(id: string): Promise<void> {
  const ref = searches().doc(id);
  if (!(await ref.get()).exists) throw new ApiError(404, "not-found", "That search is no longer in the list.");
  await ref.delete();
}

/** Empties the whole list. Returns how many words were removed. */
export async function clearSearches(): Promise<number> {
  let removed = 0;
  for (;;) {
    const snap = await searches().limit(400).get();
    if (snap.empty) break;
    await Promise.all(snap.docs.map((d) => searches().doc(d.id).delete()));
    removed += snap.size;
    if (snap.size < 400) break;
  }
  return removed;
}

export function searchesCsv(report: SearchReport): string {
  return toCsv(["search", "times searched", "found nothing", "products found last time", "last searched"], report.rows.map((r) => [r.term, r.count, r.noResults, r.lastResults, r.lastAt.slice(0, 10)]));
}
