import type { Metadata } from "next";
import { EntryCard } from "@/components/journal/EntryCard";
import { ProductGrid } from "@/components/product/ProductCard";
import { SearchBox } from "@/components/shell/SearchBox";
import { SearchLog } from "@/components/shell/SearchLog";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JOURNAL } from "@/data/journal";
import { pickProducts } from "@/data/products";
import { searchProducts } from "@/lib/commerce/filters";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await ensureShop();
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : (raw ?? "")).trim().slice(0, 80);
  const results = q ? searchProducts(q) : [];
  const needle = q.toLowerCase();
  const articles = q ? JOURNAL.filter((e) => `${e.title} ${e.summary} ${e.intro} ${e.ingredients?.join(" ") ?? ""}`.toLowerCase().includes(needle)) : [];

  return (
    <div className="page section-sm">
      {q && <SearchLog q={q} results={results.length + articles.length} />}
      <h1 className="h-page">{q ? `Results for “${q}”` : "Search"}</h1>
      <div className="mt-5 max-w-2xl">
        <SearchBox key={q} initial="" />
      </div>
      <div className="mt-10">
        {results.length > 0 && (
          <>
            <h2 className="sr-only">Products</h2>
            <p className="mb-5 text-muted">
              {results.length} {results.length === 1 ? "product" : "products"}
            </p>
            <ProductGrid products={results} priority={4} />
          </>
        )}
        {articles.length > 0 && (
          <section aria-labelledby="articles-title" className={results.length > 0 ? "mt-14" : undefined}>
            <h2 id="articles-title" className="h-section mb-6">
              From the journal
            </h2>
            <ul className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((e) => (
                <li key={e.slug}>
                  <EntryCard entry={e} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {results.length === 0 && articles.length === 0 && (
          <>
            {q && <EmptyState title="Nothing matched your search" text="Check the spelling, or try the English or Urdu name of the spice." />}
            <SectionHeading title="You might be looking for" href="/shop" linkLabel="All products" />
            <ProductGrid products={pickProducts(["green-cardamom", "black-pepper", "garam-masala", "masala-box"])} />
          </>
        )}
      </div>
    </div>
  );
}
