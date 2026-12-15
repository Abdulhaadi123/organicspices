import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopClient } from "@/components/shop/ShopClient";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { COLLECTIONS, getCollection } from "@/data/catalog";
import { ensureShop } from "@/server/shop";

export const generateStaticParams = async () => {
  await ensureShop();
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await ensureShop();
  const collection = getCollection((await params).slug);
  return collection ? { title: collection.name, description: collection.intro } : {};
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  await ensureShop();
  const collection = getCollection((await params).slug);
  if (!collection) notFound();

  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Collections", href: "/collections" }, { label: collection.name }]} />
      <header className="tile mt-4 grid sm:grid-cols-[1fr_16rem]">
        <div className="self-center p-5 sm:p-8">
          <h1 className="h-page">{collection.name}</h1>
          <p className="lead mt-2">{collection.intro}</p>
        </div>
        <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-64">
          <Image src={collection.image} alt="" fill preload sizes="(min-width: 640px) 16rem, 100vw" className="object-contain" />
        </div>
      </header>
      <div className="mt-8">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <ShopClient key={collection.slug} slugs={collection.products} hide={["use"]} />
        </Suspense>
      </div>
    </div>
  );
}
