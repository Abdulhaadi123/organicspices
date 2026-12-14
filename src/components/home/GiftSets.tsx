import { inCategory } from "@/data/catalog";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/product/ProductCard";

export function GiftSets() {
  return (
    <section className="section" aria-labelledby="gifts-title">
      <div className="page">
        <SectionHeading id="gifts-title" title="Boxes and gift sets" intro="For a wedding, Eid or a new kitchen." href="/category/gifts" linkLabel="All gift sets" />
        <ProductGrid products={inCategory("gifts")} />
      </div>
    </section>
  );
}
