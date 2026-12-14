import Image from "next/image";
import Link from "next/link";
import { COLLECTIONS } from "@/data/catalog";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function CollectionList() {
  return (
    <ul className="grid gap-3 sm:gap-5 md:grid-cols-2">
      {COLLECTIONS.map((c) => (
        <li key={c.slug}>
          <Link href={`/collections/${c.slug}`} className="tile group grid h-full min-h-52 grid-cols-[1fr_42%] items-center">
            <span className="p-5 sm:p-7">
              <span className="h-sub block group-hover:underline">{c.name}</span>
              <span className="mt-1.5 block text-[0.95rem] leading-snug text-muted">{c.summary}</span>
              <span className="mt-4 block text-sm font-bold">{c.products.length} products</span>
            </span>
            <span className="relative h-full min-h-52">
              <Image src={c.image} alt="" fill sizes="(min-width: 768px) 17rem, 42vw" className="object-contain transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Collections() {
  return (
    <section className="section" aria-labelledby="collections-title">
      <div className="page">
        <SectionHeading id="collections-title" title="Shop by what you are cooking" href="/collections" linkLabel="All collections" />
        <CollectionList />
      </div>
    </section>
  );
}
