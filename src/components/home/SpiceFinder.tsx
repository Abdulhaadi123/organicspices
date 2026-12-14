"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductGrid } from "@/components/product/ProductCard";
import { pickProducts } from "@/data/products";

const DISHES = [
  { id: "biryani", label: "Biryani", note: "Whole spices go into the pot and the rice water; a ground masala goes into the marinade.", slugs: ["basmati-rice", "biryani-masala", "biryani-spice-set", "garam-masala", "green-cardamom"], more: "/collections/biryani-and-pulao" },
  { id: "karahi", label: "Karahi and curry", note: "A karahi blend for the sauce, with Kashmiri chilli for colour and ground coriander for body.", slugs: ["karahi-masala", "kashmiri-chilli-powder", "coriander-powder", "turmeric-powder"], more: "/collections/karahi-and-curries" },
  { id: "tikka", label: "Tikka and BBQ", note: "Mix the marinade the day before, grill hot, then finish with chaat masala and lemon.", slugs: ["tikka-masala", "kashmiri-chilli-powder", "chaat-masala", "black-pepper-powder"], more: "/collections/grill-and-tikka" },
  { id: "daal", label: "Daal", note: "Turmeric and chilli go in the pot. Cumin and dried chillies are sizzled in oil and poured over at the end.", slugs: ["masoor-daal", "desi-ghee", "cumin-seed", "turmeric-powder", "whole-red-chilli", "red-chilli-powder"], more: "/collections/tadka" },
  { id: "nihari", label: "Nihari and stews", note: "A warm blend stirred in at the start, with ginger and fennel for the long cook.", slugs: ["nihari-masala", "ginger-powder", "fennel-seed", "garam-masala"], more: "/collections/nihari-and-slow-cooking" },
  { id: "chaat", label: "Chaat and snacks", note: "Sour, salty and sharp, sprinkled on at the table.", slugs: ["chaat-masala", "amchur-powder", "black-pepper-powder", "cumin-powder"], more: "/collections/chaat-and-snacks" },
  { id: "chai", label: "Chai", note: "Crush a few cardamom pods into the water, or use the blend for the same cup each day.", slugs: ["chai-masala", "green-cardamom", "cinnamon-quills", "ginger-powder"], more: "/collections/chai" },
  { id: "sweet", label: "Cakes and desserts", note: "Warm, sweet spices for batters, kheer and spiced milk.", slugs: ["almonds", "pistachios", "cinnamon-powder", "green-cardamom", "ginger-powder", "cloves"], more: "/shop" },
] as const;

/** Pick a dish and see the spices it needs. No sign-up, nothing saved. */
export function SpiceFinder() {
  const [id, setId] = useState<(typeof DISHES)[number]["id"]>("biryani");
  const dish = DISHES.find((d) => d.id === id)!;

  return (
    <section className="section" aria-labelledby="finder-title">
      <div className="page">
        <div className="bg-stone rounded-2xl px-5 py-9 sm:px-9 sm:py-12">
          <h2 id="finder-title" className="h-section">
            What does your dish need?
          </h2>
          <p className="lead mt-2 max-w-[56ch]">Choose what you are cooking and we will show the spices, daal, rice and ghee that go with it.</p>
          <div role="group" aria-label="Choose a dish" className="mt-6 flex flex-wrap gap-2">
            {DISHES.map((d) => (
              <button key={d.id} type="button" className="chip" aria-pressed={d.id === id} onClick={() => setId(d.id)}>
                {d.label}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-6">
            <p className="max-w-[62ch] text-ink/85">{dish.note}</p>
          </div>
          <div className="mt-6 rounded-xl bg-paper p-4 sm:p-6">
            <ProductGrid products={pickProducts([...dish.slugs])} />
            <Link href={dish.more} className="link mt-6 inline-block">
              See everything for {dish.label.toLowerCase()}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
