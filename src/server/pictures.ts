import "server-only";
import { CloudinaryError, getCloudinaryConfig, isCloudinaryImage, uploadFromUrl } from "./cloudinary";
import { db, type Doc } from "./db";
import { ApiError } from "./http";
import { isLocalPicture } from "./images";
import { revalidateShop } from "./shop";

/**
 * Moves the pictures that ship with the site (the files in /products, /categories and so on) onto the shop's Cloudinary
 * account, and saves the new Cloudinary addresses in the database, so every picture the shop shows comes from the database.
 * Cloudinary fetches each picture from the live site itself, so nothing big passes through the server.
 *
 * It works a few pictures at a time (the admin page calls it again until none are left) and is safe to repeat: every picture
 * keeps a fixed name on Cloudinary, so doing one twice replaces it instead of adding a copy, and a document that already
 * points to Cloudinary is left alone.
 */

type Collection = "products" | "categories" | "collections";
interface Holder {
  collection: Collection;
  id: string;
  /** every picture address the document uses */
  srcs: string[];
}

export interface PictureStatus {
  /** CLOUDINARY_URL is set */
  configured: boolean;
  /** the running site was built with this Cloudinary account, so it can show its pictures (a new build is needed after adding CLOUDINARY_URL) */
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

async function readHolders(): Promise<Holder[]> {
  const d = db();
  const [products, categories, collections] = await Promise.all([d.collection("products").get(), d.collection("categories").get(), d.collection("collections").get()]);
  const out: Holder[] = [];
  for (const doc of products.docs) {
    const images = (doc.data() as Doc | undefined)?.images;
    if (Array.isArray(images)) out.push({ collection: "products", id: doc.id, srcs: images.map((i) => String((i as { src?: unknown }).src ?? "")) });
  }
  for (const [name, snap] of [["categories", categories], ["collections", collections]] as const) {
    for (const doc of snap.docs) {
      const image = (doc.data() as Doc | undefined)?.image;
      if (typeof image === "string") out.push({ collection: name, id: doc.id, srcs: [image] });
    }
  }
  return out;
}

const uniqueLocal = (holders: Holder[]): string[] => [...new Set(holders.flatMap((h) => h.srcs).filter(isLocalPicture))].sort();

export async function pictureStatus(): Promise<PictureStatus> {
  const cfg = getCloudinaryConfig();
  const holders = await readHolders();
  const all = new Set(holders.flatMap((h) => h.srcs));
  const pending = uniqueLocal(holders).length;
  const onCloudinary = [...all].filter(isCloudinaryImage).length;
  return {
    configured: !!cfg,
    trusted: !!cfg && process.env.CLOUDINARY_BUILT_CLOUD === cfg.cloudName,
    total: pending + onCloudinary,
    onCloudinary,
    pending,
  };
}

/** `/products/almonds-bowl.webp` becomes `organicspices/catalog/products/almonds-bowl` on Cloudinary. */
export function catalogPublicId(path: string): string {
  const folder = process.env.CLOUDINARY_CATALOG_FOLDER?.trim() || "organicspices/catalog";
  return `${folder}/${path.replace(/^\//, "").replace(/\.[A-Za-z0-9]+$/, "")}`;
}

async function inParallel<T>(items: T[], size: number, fn: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) await fn(items[next++]);
    }),
  );
}

export async function movePictures(opts: { origin: string; limit: number }): Promise<PictureMoveResult> {
  const cfg = getCloudinaryConfig();
  if (!cfg) throw new ApiError(503, "storage-off", "Cloudinary is not set up yet. Add CLOUDINARY_URL in Vercel, deploy again, and then run this.");
  if (process.env.CLOUDINARY_BUILT_CLOUD !== cfg.cloudName) {
    throw new ApiError(409, "redeploy-needed", "The site was built before CLOUDINARY_URL was added, so it cannot show Cloudinary pictures yet. Deploy the site once more, then run this again.");
  }
  if (!/^https?:\/\/[A-Za-z0-9.\-]+(:\d+)?$/.test(opts.origin)) throw new ApiError(400, "invalid", "Could not tell which address the site is on.");

  const holders = await readHolders();
  const all = uniqueLocal(holders);
  const batch = all.slice(0, opts.limit);
  const moved = new Map<string, string>();
  const failed: PictureMoveResult["failed"] = [];
  let fatal: ApiError | null = null;

  await inParallel(batch, 6, async (path) => {
    if (fatal) return;
    try {
      moved.set(path, (await uploadFromUrl(`${opts.origin}${path}`, catalogPublicId(path))).url);
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      console.error("[pictures] could not move", path, "-", reason);
      if (e instanceof CloudinaryError && (e.status === 401 || e.status === 403)) {
        fatal = new ApiError(502, "storage-failed", "Cloudinary refused the request. Check the CLOUDINARY_URL setting (API key, secret and cloud name).");
      } else {
        failed.push({ path, reason: reason.slice(0, 200) });
      }
    }
  });
  if (fatal && moved.size === 0) throw fatal;

  // point every document that used a moved picture at its new address
  const d = db();
  for (const h of holders) {
    if (!h.srcs.some((s) => moved.has(s))) continue;
    const ref = d.collection(h.collection).doc(h.id);
    const snap = await ref.get();
    const data = snap.data() as Doc | undefined;
    if (!data) continue;
    if (h.collection === "products") {
      const images = (data.images as { src: string; alt: string }[]).map((i) => ({ ...i, src: moved.get(i.src) ?? i.src }));
      await ref.update({ images });
    } else {
      await ref.update({ image: moved.get(String(data.image)) ?? data.image });
    }
  }

  const remaining = all.length - moved.size;
  if (remaining === 0) await d.collection("meta").doc("pictures").set({ movedAt: new Date().toISOString(), count: moved.size });
  if (moved.size > 0) revalidateShop();
  const status = await pictureStatus();
  return { moved: moved.size, remaining, total: status.total, failed };
}
