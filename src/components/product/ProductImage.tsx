import Image from "next/image";
import type { Picture } from "@/data/products";
import { cn } from "@/lib/cn";

/** A cut-out render with its own shadow. The parent supplies the shape and the colour behind it. */
export function ProductImage({ picture, sizes, priority, className, alt }: { picture: Picture; sizes: string; priority?: boolean; className?: string; alt?: string }) {
  return <Image src={picture.src} alt={alt ?? picture.alt} fill sizes={sizes} preload={priority} fetchPriority={priority ? "high" : undefined} className={cn("object-contain", className)} />;
}
