"use client";

import Image from "next/image";
import Link from "next/link";
import { GitCompareArrows, X } from "lucide-react";
import { CATEGORIES } from "@/data/catalog";
import { HEAT_LABEL, defaultVariant, pickProducts, type Product } from "@/data/products";
import { useHydrated } from "@/hooks/useHydrated";
import { formatPKR } from "@/lib/format";
import { useCartStore } from "@/store/useCartStore";
import { useShopperStore } from "@/store/useShopperStore";
import { EmptyState } from "@/components/ui/EmptyState";
import { Price } from "@/components/ui/Price";

const ROWS: { label: string; value: (p: Product) => React.ReactNode }[] = [
  { label: "Price", value: (p) => <Price amount={defaultVariant(p).price} compareAt={defaultVariant(p).compareAt} /> },
  { label: "Sizes", value: (p) => p.variants.map((v) => `${v.label} (${formatPKR(v.price)})`).join(", ") },
  { label: "Category", value: (p) => CATEGORIES.find((c) => c.id === p.category)?.name },
  { label: "Heat", value: (p) => (p.heat === undefined ? "Varies" : HEAT_LABEL[p.heat]) },
  { label: "Flavour", value: (p) => p.summary },
  { label: "Ingredients", value: (p) => p.ingredients },
  { label: "Good for", value: (p) => p.usage.join(". ") },
];

export function ComparePage() {
  const hydrated = useHydrated();
  const { compare, toggleCompare, clearCompare } = useShopperStore();
  const add = useCartStore((s) => s.add);
  if (!hydrated) return <div className="min-h-[50vh]" />;
  const products = pickProducts(compare);

  if (!products.length)
    return (
      <EmptyState icon={<GitCompareArrows className="h-6 w-6" />} title="Nothing to compare yet" text="Use the compare button on a product to line up as many as four side by side.">
        <Link href="/shop" className="btn btn-primary">
          Shop all products
        </Link>
      </EmptyState>
    );

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={clearCompare} className="link text-sm">
          Clear comparison
        </button>
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[36rem] table-fixed border-collapse text-left text-[0.95rem]">
          <thead>
            <tr>
              <th className="w-32">
                <span className="sr-only">Feature</span>
              </th>
              {products.map((p) => (
                <th key={p.slug} scope="col" className="p-3 align-top font-normal">
                  <div className="relative mb-3 aspect-[4/5] max-w-48 overflow-hidden rounded-xl bg-mist">
                    <Image src={p.images[0].src} alt="" fill sizes="192px" className="object-cover" />
                    <button type="button" onClick={() => toggleCompare(p.slug)} className="icon-btn absolute right-1.5 top-1.5 bg-white" aria-label={`Remove ${p.name} from comparison`}>
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <Link href={`/product/${p.slug}`} className="font-bold hover:underline">
                    {p.name}
                  </Link>
                  <button type="button" className="btn btn-secondary btn-sm mt-2 block" onClick={() => add(p.slug, defaultVariant(p).id)}>
                    Add to bag
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className="border-t border-line align-top">
                <th scope="row" className="py-3 pr-3 font-semibold">
                  {row.label}
                </th>
                {products.map((p) => (
                  <td key={p.slug} className="p-3 text-muted">
                    {row.value(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
