import { PRODUCTS, onSale } from "@/data/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductRail } from "@/components/product/ProductRail";

export function Offers() {
  return (
    <section className="section" aria-labelledby="offers-title">
      <div className="page">
        <SectionHeading id="offers-title" title="On offer now" href="/shop?offers=1" linkLabel="All offers" />
        <ProductRail products={PRODUCTS.filter(onSale)} label="products on offer" />
      </div>
    </section>
  );
}
