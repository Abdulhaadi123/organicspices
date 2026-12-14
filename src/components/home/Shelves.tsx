import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, inCategory } from "@/data/catalog";
import type { CategoryId } from "@/data/products";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** The six shelves of the store. Spices stand for three categories, so they are counted together. */
const SHELVES: { href: string; name: string; image: string; ids: CategoryId[]; line: string }[] = [
  { href: "/category/whole", name: "Spices", image: "/categories/whole.webp", ids: ["whole", "ground", "blends"], line: "Whole, ground and blended" },
  ...(["dryfruits", "pulses", "ghee", "rice", "tea"] as const).map((id) => {
    const c = CATEGORIES.find((x) => x.id === id)!;
    return { href: `/category/${id}`, name: c.name, image: c.image, ids: [id], line: c.short };
  }),
];

export function Shelves() {
  return (
    <section className="section-sm" aria-labelledby="shelves-title">
      <div className="page">
        <SectionHeading id="shelves-title" title="Shop by shelf" intro="Spices, nuts, daal, ghee, rice and tea, packed in jars, bags and bottles and sent in one order." href="/shop" linkLabel="All products" />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-5 xl:grid-cols-6">
          {SHELVES.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-md bg-stone">
                  <Image src={s.image} alt="" fill sizes="(min-width: 1280px) 11rem, (min-width: 768px) 30vw, 46vw" className="object-cover transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.045]" />
                </span>
                <span className="mt-3 block font-display text-[1.08rem] font-bold leading-tight group-hover:text-chilli">{s.name}</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted">{s.line}</span>
                <span className="tnum mt-1 block text-sm text-ink/70">{s.ids.reduce((n, id) => n + inCategory(id).length, 0)} products</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
