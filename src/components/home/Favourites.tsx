import { pickProducts } from "@/data/products";
import { ProductRail } from "@/components/product/ProductRail";
import { SectionHeading } from "@/components/ui/SectionHeading";

const PICKS = ["turmeric-powder", "cumin-seed", "red-chilli-powder", "garam-masala", "green-cardamom", "black-pepper", "karahi-masala", "chaat-masala", "coriander-powder", "cinnamon-quills", "tikka-masala", "chai-masala"];

export function Favourites() {
  return (
    <section className="section-sm" aria-labelledby="favourites-title">
      <div className="page">
        <SectionHeading id="favourites-title" title="Kitchen favourites" intro="The spices most home kitchens start with, and the blends that save time." href="/shop" linkLabel="Shop all spices" />
        <ProductRail products={pickProducts(PICKS)} label="kitchen favourites" />
      </div>
    </section>
  );
}
