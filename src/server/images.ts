import "server-only";
import { isCloudinaryImage } from "./cloudinary";

/** Pictures may come from the shop's own folders or its own Cloudinary account. Nothing else is accepted. */
export function isAllowedImage(src: string): boolean {
  if (/^\/(products|categories|hero|journal|collections)\/[A-Za-z0-9._\-/]+\.(webp|jpg|jpeg|png|avif|svg)$/i.test(src) && !src.includes("..") && !src.includes("//")) return true;
  return isCloudinaryImage(src);
}
