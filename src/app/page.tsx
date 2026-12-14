import { CategoryGrid } from "@/components/home/CategoryGrid";
import { BlendsFeature } from "@/components/home/BlendsFeature";
import { Collections } from "@/components/home/Collections";
import { Chai, Freshness, GroundSpices, WholeSpices } from "@/components/home/Films";
import { FaqTeaser } from "@/components/home/FaqTeaser";
import { Favourites } from "@/components/home/Favourites";
import { Finale } from "@/components/home/Finale";
import { GiftSets } from "@/components/home/GiftSets";
import { HeatLadder } from "@/components/home/HeatLadder";
import { Hero } from "@/components/home/Hero";
import { JournalTeaser } from "@/components/home/JournalTeaser";
import { Offers } from "@/components/home/Offers";
import { ProductTabs } from "@/components/home/ProductTabs";
import { Resources } from "@/components/home/Resources";
import { SpiceFinder } from "@/components/home/SpiceFinder";
import { Statement } from "@/components/home/Statement";
import { TrustBar } from "@/components/home/TrustBar";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";

/** Shelves and scenes take turns, so no two films play back to back. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <CategoryGrid />
      <Statement />
      <Favourites />
      <WholeSpices />
      <ProductTabs />
      <SpiceFinder />
      <HeatLadder />
      <GroundSpices />
      <BlendsFeature />
      <GiftSets />
      <Chai />
      <Collections />
      <JournalTeaser />
      <Freshness />
      <Offers />
      <Resources />
      <FaqTeaser />
      <RecentlyViewed />
      <Finale />
    </>
  );
}
