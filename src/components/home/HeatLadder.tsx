/** Every spice we sell, sorted by how much heat it adds, using the heat marked on each product page. */
import Image from "next/image";
import Link from "next/link";
import { HEAT_LABEL, PRODUCTS, type Product } from "@/data/products";
import { SectionHeading } from "@/components/ui/SectionHeading";

const SHOWN = 5;
/** the bar under each heading, from pale haldi to chilli */
const BAR = ["#e9d9a0", "#e0a11e", "#d2581b", "#a81d12"];
const NOTE = ["Safe for every table", "A little warmth", "Noticeable, not sharp", "Use a pinch at a time"];

function Row({ p }: { p: Product }) {
  const picture = p.images.find((i) => i.src.includes("-bowl")) ?? p.images[0];
  return (
    <li className="border-b border-ink/15">
      <Link href={`/product/${p.slug}`} className="group flex items-center gap-3.5 py-3">
        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-stone">
          <Image src={picture.src} alt="" fill sizes="3rem" className="object-cover" />
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate font-semibold group-hover:text-chilli">{p.name}</span>
          {p.local && <span className="local block truncate text-[0.95rem] text-muted">{p.local}</span>}
        </span>
      </Link>
    </li>
  );
}

export function HeatLadder() {
  const groups = HEAT_LABEL.map((label, heat) => ({ label, heat, items: PRODUCTS.filter((p) => p.heat === heat) }));
  return (
    <section className="section" aria-labelledby="heat-title">
      <div className="page">
        <SectionHeading id="heat-title" title="From mild to hot" intro="Heat decides how much of a spice goes into the pot. Start at the left if you are cooking for children or for a mixed table." href="/guide" linkLabel="Open the spice guide" />
        <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map(({ label, heat, items }) => (
            <div key={label}>
              <div className="h-3 rounded-sm" style={{ background: BAR[heat] }} aria-hidden="true" />
              <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.02em]">{label}</h3>
              <p className="text-sm text-muted">
                {NOTE[heat]}. <span className="tnum">{items.length}</span> spices
              </p>
              <ul className="mt-4 border-t border-ink/15">
                {items.slice(0, SHOWN).map((p) => (
                  <Row key={p.slug} p={p} />
                ))}
              </ul>
              {items.length > SHOWN && (
                <Link href="/guide" className="link mt-1 inline-block py-2 text-sm">
                  and {items.length - SHOWN} more in the guide
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
