import type { Metadata } from "next";
import { ProductGrid } from "@/components/product/ProductCard";
import { SearchBox } from "@/components/shell/SearchBox";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { pickProducts } from "@/data/products";
import { searchProducts } from "@/lib/commerce/filters";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : (raw ?? "")).trim().slice(0, 80);
  const results = q ? searchProducts(q) : [];

  return (
    <div className="page section-sm">
      <h1 className="h-page">{q ? `Results for “${q}”` : "Search"}</h1>
      <div className="mt-5 max-w-2xl">
        <SearchBox key={q} initial="" />
      </div>
      <div className="mt-10">
        {results.length > 0 ? (
          <>
            <p className="mb-5 text-muted">
              {results.length} {results.length === 1 ? "product" : "products"}
            </p>
            <ProductGrid products={results} priority={4} />
          </>
        ) : (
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
