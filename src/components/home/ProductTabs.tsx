"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { pickProducts } from "@/data/products";
import { cn } from "@/lib/cn";
import { ProductGrid } from "@/components/product/ProductCard";

interface Tab {
  id: string;
  label: string;
  href: string;
  slugs: string[];
}

/** A row of tabs, each showing eight products and a link to the whole shelf. */
function ShelfTabs({ id, title, tabs }: { id: string; title: string; tabs: Tab[] }) {
  const [active, setActive] = useState(0);
  const tab = tabs[active];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setActive(next);
    document.getElementById(`tab-${id}-${tabs[next].id}`)?.focus();
  };

  return (
    <section className="section" aria-labelledby={`${id}-title`}>
      <div className="page">
        <h2 id={`${id}-title`} className="h-section">
          {title}
        </h2>
        <div className="mb-8 mt-4 flex items-center justify-between gap-4 border-b border-line">
          <div role="tablist" aria-label={title} onKeyDown={onKey} className="no-scrollbar relative flex gap-6 overflow-x-auto">
            {tabs.map((t, i) => (
              <button key={t.id} id={`tab-${id}-${t.id}`} type="button" role="tab" aria-selected={i === active} aria-controls={`${id}-panel`} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)} className={cn("shrink-0 border-b-2 py-3 font-semibold", i === active ? "border-chilli" : "border-transparent text-muted")}>
                {t.label}
              </button>
            ))}
          </div>
          <Link href={tab.href} className="link shrink-0 max-sm:hidden">
            View all
          </Link>
        </div>
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`tab-${id}-${tab.id}`}>
          <ProductGrid products={pickProducts(tab.slugs)} />
        </div>
      </div>
    </section>
  );
}

const SPICE_TABS: Tab[] = [
  { id: "essentials", label: "Kitchen essentials", href: "/collections/everyday-cooking", slugs: ["cumin-seed", "turmeric-powder", "red-chilli-powder", "black-pepper", "coriander-seed", "garam-masala", "green-cardamom", "masala-box"] },
  { id: "rice", label: "Biryani and pulao", href: "/collections/biryani-and-pulao", slugs: ["biryani-masala", "biryani-spice-set", "green-cardamom", "cloves", "cinnamon-quills", "bay-leaf", "star-anise", "black-pepper"] },
  { id: "grill", label: "Grill and tikka", href: "/collections/grill-and-tikka", slugs: ["grill-spice-set", "tikka-masala", "kashmiri-chilli-powder", "chaat-masala", "black-pepper-powder", "red-chilli-powder", "cumin-powder", "amchur-powder"] },
  { id: "new", label: "New arrivals", href: "/shop", slugs: ["nihari-masala", "karahi-masala", "ginger-powder", "cinnamon-powder", "amchur-powder", "black-pepper-powder", "kashmiri-chilli-powder", "everyday-powder-set"] },
];

const PANTRY_TABS: Tab[] = [
  { id: "dryfruits", label: "Dry fruits", href: "/category/dryfruits", slugs: ["almonds", "cashews", "pistachios", "walnuts", "dates", "raisins", "dried-figs", "dried-apricots"] },
  { id: "daal", label: "Daal and pulses", href: "/category/pulses", slugs: ["masoor-daal", "moong-daal", "chana-daal", "mash-daal", "toor-daal", "kabuli-chana", "kala-chana", "red-kidney-beans"] },
  { id: "ghee", label: "Ghee and oils", href: "/category/ghee", slugs: ["desi-ghee", "cow-ghee", "mustard-oil", "olive-oil", "sunflower-oil", "coconut-oil"] },
  { id: "rice", label: "Rice and flour", href: "/category/rice", slugs: ["basmati-rice", "sella-rice", "atta", "besan", "sooji", "maida"] },
  { id: "tea", label: "Tea and honey", href: "/category/tea", slugs: ["black-tea", "green-tea", "honey", "jaggery", "sugar"] },
];

export const ProductTabs = () => <ShelfTabs id="popular" title="Spices by the jar" tabs={SPICE_TABS} />;
export const PantryTabs = () => <ShelfTabs id="pantry" title="The weekly shop" tabs={PANTRY_TABS} />;
