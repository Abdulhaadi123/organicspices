import { pickProducts } from "@/data/products";
import { BowlRail } from "@/components/home/BowlRail";
import { SectionHeading } from "@/components/ui/SectionHeading";

const PICKS = ["turmeric-powder", "almonds", "masoor-daal", "red-chilli-powder", "desi-ghee", "basmati-rice", "cumin-seed", "dates", "garam-masala", "honey", "green-cardamom", "chana-daal"];

export function Favourites() {
  return (
    <section className="section-sm" aria-labelledby="favourites-title">
      <div className="page">
        <SectionHeading id="favourites-title" title="Kitchen favourites" intro="What most home kitchens reach for first: a few spices, a daal, ghee and rice." href="/shop" linkLabel="Shop all products" />
        <BowlRail products={pickProducts(PICKS)} label="kitchen favourites" />
      </div>
    </section>
  );
}
