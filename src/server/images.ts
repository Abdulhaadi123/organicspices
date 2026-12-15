import "server-only";
import { isCloudinaryImage } from "./cloudinary";

const LOCAL_PICTURE = /^\/(products|categories|hero|journal|collections)\/[A-Za-z0-9._\-/]+\.(webp|jpg|jpeg|png|avif|svg)$/i;

/** A picture that ships with the site itself (a file in the site's own folders), as opposed to one on Cloudinary. */
export function isLocalPicture(src: string): boolean {
  return LOCAL_PICTURE.test(src) && !src.includes("..") && !src.includes("//");
}

/** Pictures may come from the shop's own folders or its own Cloudinary account. Nothing else is accepted. */
export function isAllowedImage(src: string): boolean {
  return isLocalPicture(src) || isCloudinaryImage(src);
}
