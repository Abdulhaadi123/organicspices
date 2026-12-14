import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, inCategory } from "@/data/catalog";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function CategoryGrid() {
  return (
    <section className="section" aria-labelledby="categories-title">
      <div className="page">
        <SectionHeading id="categories-title" title="Shop by category" href="/shop" linkLabel="All products" />
        <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link href={`/category/${c.id}`} className="group block">
                <span className="photo relative block aspect-[4/5]">
                  <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 20rem, 48vw" className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]" />
                </span>
                <span className="h-sub mt-3 block group-hover:underline">{c.name}</span>
                <span className="block text-sm leading-snug text-muted">
                  {c.short}. {inCategory(c.id).length} products
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
