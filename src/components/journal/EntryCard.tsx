import Image from "next/image";
import Link from "next/link";
import type { Entry } from "@/data/journal";

export function EntryCard({ entry, priority = false, sizes = "(min-width: 1024px) 26rem, (min-width: 640px) 45vw, 100vw" }: { entry: Entry; priority?: boolean; sizes?: string }) {
  const { cover } = entry;
  return (
    <Link href={`/journal/${entry.slug}`} className="group block">
      <span className="tile relative block aspect-[4/3] overflow-hidden" style={{ background: cover.wash }}>
        <Image src={cover.src} alt="" fill preload={priority} sizes={sizes} className={cover.fit === "cover" ? "object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]" : "object-contain p-3 transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"} />
      </span>
      <span className="mt-3 flex items-center gap-3 text-sm text-muted">
        <span className="font-bold text-chilli">{entry.kind}</span>
        <span>{entry.time}</span>
      </span>
      <span className="h-sub mt-1 block group-hover:underline">{entry.title}</span>
      <span className="mt-1 block text-[0.95rem] leading-snug text-muted">{entry.summary}</span>
    </Link>
  );
}
