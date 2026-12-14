import { CategoryGrid } from "@/components/home/CategoryGrid";
import { Collections } from "@/components/home/Collections";
import { Chai, Freshness, GroundSpices, WholeSpices } from "@/components/home/Films";
import { GiftSets } from "@/components/home/GiftSets";
import { Hero } from "@/components/home/Hero";
import { Offers } from "@/components/home/Offers";
import { ProductTabs } from "@/components/home/ProductTabs";
import { TrustBar } from "@/components/home/TrustBar";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";

/** Shelves and scenes take turns, so no two films play back to back. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <CategoryGrid />
      <WholeSpices />
      <ProductTabs />
      <GroundSpices />
      <GiftSets />
      <Chai />
      <Collections />
      <Freshness />
      <Offers />
      <RecentlyViewed />
    </>
  );
}
