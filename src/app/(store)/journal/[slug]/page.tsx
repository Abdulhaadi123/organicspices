import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Users } from "lucide-react";
import { EntryCard } from "@/components/journal/EntryCard";
import { ProductGrid } from "@/components/product/ProductCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BRAND } from "@/data/brand";
import { JOURNAL, getEntry, type Entry } from "@/data/journal";
import { pickProducts } from "@/data/products";
import { absolute } from "@/lib/site";
import { ensureShop } from "@/server/shop";

export const dynamicParams = false;
export const generateStaticParams = async () => {
  await ensureShop();
  return JOURNAL.map((e) => ({ slug: e.slug }));
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await ensureShop();
  const entry = getEntry((await params).slug);
  return entry ? { title: entry.title, description: entry.summary, openGraph: { images: [entry.cover.src] } } : {};
}

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Search engines can show recipes with their ingredients and steps, so the data is given in their format. */
function structuredData(entry: Entry) {
  const base = { "@context": "https://schema.org", name: entry.title, description: entry.summary, image: absolute(entry.cover.src), author: { "@type": "Organization", name: BRAND.name } };
  if (entry.kind === "Recipe") {
    return { ...base, "@type": "Recipe", recipeYield: entry.serves, recipeIngredient: entry.ingredients, recipeInstructions: entry.sections.flatMap((s) => s.steps ?? []).map((text) => ({ "@type": "HowToStep", text })) };
  }
  return { ...base, "@type": "Article", headline: entry.title };
}

export default async function EntryPage({ params }: { params: Promise<{ slug: string }> }) {
  await ensureShop();
  const entry = getEntry((await params).slug);
  if (!entry) notFound();
  const more = JOURNAL.filter((e) => e.slug !== entry.slug && e.kind === entry.kind).concat(JOURNAL.filter((e) => e.kind !== entry.kind)).slice(0, 3);

  return (
    <div className="page section-sm">
      <JsonLd data={structuredData(entry)} />
      <Breadcrumbs trail={[{ label: "Journal", href: "/journal" }, { label: entry.title }]} />

      <header className="mt-4 max-w-3xl">
        <p className="font-bold text-chilli">{entry.kind}</p>
        <h1 className="h-page mt-1">{entry.title}</h1>
        <p className="lead mt-3">{entry.intro}</p>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" aria-hidden="true" /> {entry.time}
          </span>
          {entry.serves && (
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" aria-hidden="true" /> {entry.serves}
            </span>
          )}
        </p>
      </header>

      <div className="tile relative mt-7 aspect-[16/9] max-h-[30rem] w-full" style={{ background: entry.cover.wash }}>
        <Image src={entry.cover.src} alt="" fill preload sizes="(min-width: 1360px) 1360px, 100vw" className={entry.cover.fit === "cover" ? "object-cover" : "object-contain p-4"} />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,42rem)_20rem] lg:justify-between">
        <article className="prose-page prose-article">
          {entry.sections.map((s) => (
            <section key={s.heading} aria-labelledby={slugify(s.heading)}>
              <h2 id={slugify(s.heading)}>{s.heading}</h2>
              {s.text?.map((t) => <p key={t}>{t}</p>)}
              {s.list && (
                <ul>
                  {s.list.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
              {s.steps && (
                <ol>
                  {s.steps.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ol>
              )}
            </section>
          ))}
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label={entry.ingredients ? "Ingredients" : "In this guide"}>
          {entry.ingredients ? (
            <div className="panel p-5">
              <h2 className="h-sub">Ingredients</h2>
              <ul className="mt-3 divide-y divide-line">
                {entry.ingredients.map((i) => (
                  <li key={i} className="py-2 text-[0.95rem]">
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <nav className="panel p-5" aria-label="In this guide">
              <h2 className="h-sub">In this guide</h2>
              <ul className="mt-3 divide-y divide-line">
                {entry.sections.map((s) => (
                  <li key={s.heading}>
                    <a href={`#${slugify(s.heading)}`} className="block py-2 text-[0.95rem] hover:underline">
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
      </div>

      <section className="section-sm" aria-labelledby="used-title">
        <SectionHeading id="used-title" title={entry.kind === "Recipe" ? "Spices for this recipe" : "Spices mentioned"} href="/shop" linkLabel="Shop all spices" />
        <ProductGrid products={pickProducts(entry.products)} />
      </section>

      <section aria-labelledby="more-title">
        <SectionHeading id="more-title" title="Keep reading" href="/journal" linkLabel="All articles" />
        <ul className="grid gap-x-5 gap-y-9 sm:grid-cols-3">
          {more.map((e) => (
            <li key={e.slug}>
              <EntryCard entry={e} />
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-12 text-center text-sm text-muted">
        Questions about a spice? <Link href="/contact" className="link">Ask us</Link>.
      </p>
    </div>
  );
}
