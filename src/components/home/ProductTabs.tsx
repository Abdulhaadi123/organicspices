"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { pickProducts } from "@/data/products";
import { cn } from "@/lib/cn";
import { ProductGrid } from "@/components/product/ProductCard";

const TABS = [
  { id: "essentials", label: "Kitchen essentials", href: "/collections/everyday-cooking", slugs: ["cumin-seed", "turmeric-powder", "red-chilli-powder", "black-pepper", "coriander-seed", "garam-masala", "green-cardamom", "masala-box"] },
  { id: "rice", label: "Biryani and pulao", href: "/collections/biryani-and-pulao", slugs: ["biryani-masala", "biryani-spice-set", "green-cardamom", "cloves", "cinnamon-quills", "bay-leaf", "star-anise", "black-pepper"] },
  { id: "grill", label: "Grill and tikka", href: "/collections/grill-and-tikka", slugs: ["grill-spice-set", "tikka-masala", "kashmiri-chilli-powder", "chaat-masala", "black-pepper-powder", "red-chilli-powder", "cumin-powder", "amchur-powder"] },
  { id: "new", label: "New arrivals", href: "/shop", slugs: ["nihari-masala", "karahi-masala", "ginger-powder", "cinnamon-powder", "amchur-powder", "black-pepper-powder", "kashmiri-chilli-powder", "everyday-powder-set"] },
];

export function ProductTabs() {
  const [active, setActive] = useState(0);
  const tab = TABS[active];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    setActive(next);
    document.getElementById(`tab-${TABS[next].id}`)?.focus();
  };

  return (
    <section className="section" aria-labelledby="popular-title">
      <div className="page">
        <h2 id="popular-title" className="h-section">
          Spices by the jar
        </h2>
        <div className="mb-8 mt-4 flex items-center justify-between gap-4 border-b border-line">
          <div role="tablist" aria-label="Product groups" onKeyDown={onKey} className="no-scrollbar relative flex gap-6 overflow-x-auto">
            {TABS.map((t, i) => (
              <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={i === active} aria-controls="tab-panel" tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)} className={cn("shrink-0 border-b-2 py-3 font-semibold", i === active ? "border-chilli" : "border-transparent text-muted")}>
                {t.label}
              </button>
            ))}
          </div>
          <Link href={tab.href} className="link shrink-0 max-sm:hidden">
            View all
          </Link>
        </div>
        <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab.id}`}>
          <ProductGrid products={pickProducts(tab.slugs)} />
        </div>
      </div>
    </section>
  );
}
