import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/ui/Price";
import { inCategory } from "@/data/catalog";
import { defaultVariant } from "@/data/products";

/** The blends, listed with what each is for, beside the photograph of the shelf. */
export function BlendsFeature() {
  const blends = inCategory("blends");
  return (
    <section className="section" aria-labelledby="blends-title">
      <div className="page grid items-center gap-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
        <div className="tile relative aspect-[4/5] overflow-hidden">
          <Image src="/categories/blends.webp" alt="Garam masala in a brass bowl, surrounded by whole spices" fill sizes="(min-width: 1024px) 26rem, 100vw" className="object-cover" />
        </div>
        <div>
          <h2 id="blends-title" className="h-section">
            Masala blends for the dishes you cook most
          </h2>
          <p className="lead mt-3 max-w-[56ch]">Each blend is mixed in fixed proportions, so a biryani or karahi tastes the same every time you make it.</p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {blends.map((p) => (
              <li key={p.slug}>
                <Link href={`/product/${p.slug}`} className="group grid grid-cols-[3.75rem_1fr_auto] items-center gap-4 py-3">
                  <span className="tile relative block aspect-square" style={{ background: p.wash }}>
                    <Image src={p.images[0].src} alt="" fill sizes="3.75rem" className="object-contain" />
                  </span>
                  <span>
                    <span className="block font-bold group-hover:underline">{p.name}</span>
                    <span className="block text-sm text-muted">{p.summary}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-xs text-muted">From</span>
                    <Price amount={defaultVariant(p).price} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/category/blends" className="btn btn-dark mt-6">
            Shop all blends
          </Link>
        </div>
      </div>
    </section>
  );
}
