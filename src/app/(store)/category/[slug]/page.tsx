import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopClient } from "@/components/shop/ShopClient";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CATEGORIES, getCategory, inCategory } from "@/data/catalog";
import { ensureShop } from "@/server/shop";

export const generateStaticParams = async () => {
  await ensureShop();
  return CATEGORIES.map((c) => ({ slug: c.id }));
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await ensureShop();
  const category = getCategory((await params).slug);
  return category ? { title: category.name, description: category.intro } : {};
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  await ensureShop();
  const category = getCategory((await params).slug);
  if (!category) notFound();

  return (
    <>
      <header className="bg-stone">
        <div className="page grid items-center gap-x-10 sm:grid-cols-[1fr_minmax(0,18rem)]">
          <div className="py-8">
            <Breadcrumbs trail={[{ label: "Shop", href: "/shop" }, { label: category.name }]} />
            <h1 className="h-page mt-3">{category.name}</h1>
            <p className="mt-2 max-w-[52ch] text-ink/80">{category.intro}</p>
          </div>
          <div className="fade-edges relative h-72 max-sm:hidden">
            <Image src={category.image} alt="" fill preload sizes="18rem" className="object-cover" />
          </div>
        </div>
      </header>
      <div className="page section-sm">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <ShopClient key={category.id} slugs={inCategory(category.id).map((p) => p.slug)} hide={["category"]} />
        </Suspense>
      </div>
    </>
  );
}
