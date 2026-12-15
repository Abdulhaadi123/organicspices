import { BlendsFeature } from "@/components/home/BlendsFeature";
import { Collections } from "@/components/home/Collections";
import { Chai, Daal, DryFruits, Freshness, Ghee, GroundSpices, WholeSpices } from "@/components/home/Films";
import { FaqTeaser } from "@/components/home/FaqTeaser";
import { Favourites } from "@/components/home/Favourites";
import { Finale } from "@/components/home/Finale";
import { GiftSets } from "@/components/home/GiftSets";
import { HeatLadder } from "@/components/home/HeatLadder";
import { Hero } from "@/components/home/Hero";
import { JournalTeaser } from "@/components/home/JournalTeaser";
import { Offers } from "@/components/home/Offers";
import { PantryTabs, ProductTabs } from "@/components/home/ProductTabs";
import { Shelves } from "@/components/home/Shelves";
import { Resources } from "@/components/home/Resources";
import { SpiceFinder } from "@/components/home/SpiceFinder";
import { Statement } from "@/components/home/Statement";
import { TrustBar } from "@/components/home/TrustBar";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { ensureShop } from "@/server/shop";

/** Shelves and scenes take turns, so no two films play back to back. */
export default async function HomePage() {
  await ensureShop();
  return (
    <>
      <Hero />
      <TrustBar />
      <Shelves />
      <Favourites />
      <Statement />
      <WholeSpices />
      <ProductTabs />
      <SpiceFinder />
      <HeatLadder />
      <GroundSpices />
      <BlendsFeature />
      <DryFruits />
      <PantryTabs />
      <Daal />
      <GiftSets />
      <Chai />
      <Collections />
      <Ghee />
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
