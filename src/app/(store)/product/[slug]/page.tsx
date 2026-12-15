import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banknote, RotateCcw, Truck } from "lucide-react";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductRail } from "@/components/product/ProductRail";
import { RecentlyViewed, TrackView } from "@/components/product/RecentlyViewed";
import { StickyBuyBar } from "@/components/product/StickyBuyBar";
import { JsonLd } from "@/components/seo/JsonLd";
import { Accordion } from "@/components/ui/Accordion";
import { ProductReviews } from "@/components/product/ProductReviews";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BRAND } from "@/data/brand";
import { CATEGORIES } from "@/data/catalog";
import { HEAT_LABEL, PRODUCTS, defaultVariant, fromPrice, getProduct, pickProducts, soldOut } from "@/data/products";
import { formatPKR } from "@/lib/format";
import { absolute } from "@/lib/site";
import { ensureShop } from "@/server/shop";

export const generateStaticParams = async () => {
  await ensureShop();
  return PRODUCTS.map((p) => ({ slug: p.slug }));
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await ensureShop();
  const p = getProduct((await params).slug);
  if (!p) return {};
  return { title: p.local ? `${p.name} (${p.local})` : p.name, description: `${p.summary}. From ${formatPKR(fromPrice(p))}.`, openGraph: { images: [p.images[0].src] } };
}

const STORAGE: Record<string, string> = {
  whole: "Keep sealed in a cool, dark cupboard. Best used within 12 months.",
  ground: "Keep sealed in a cool, dark cupboard. Best used within 6 months.",
  blends: "Keep sealed in a cool, dark cupboard. Best used within 6 months.",
  dryfruits: "Keep the jar closed in a cool, dry cupboard. In summer, keep nuts in the fridge.",
  pulses: "Keep in a closed container in a cool, dry cupboard, away from damp.",
  ghee: "Keep closed and away from the stove. Always use a clean, dry spoon.",
  rice: "Keep closed in a dry cupboard. Roll the bag shut or move it to a tin once opened.",
  tea: "Keep closed in a dry cupboard, away from strong smells.",
  gifts: "Keep the jars sealed in a cool, dark cupboard.",
};

const FORM: Record<string, string> = { whole: "Whole spice", ground: "Ground spice", blends: "Ground blend", dryfruits: "Dry fruit and nuts", pulses: "Daal and pulses", ghee: "Ghee and oils", rice: "Rice and flour", tea: "Tea, sugar and honey", gifts: "Gift set" };

const packaging = (p: { slug: string; pack?: string }) => (p.slug === "masala-box" ? "Stainless steel box with seven cups, spoon and lid" : p.pack === "pouch" ? "Kraft paper bag with a folded, taped top" : p.pack === "bottle" ? "Glass bottle with a screw cap" : "Glass jar with a brass finish lid");

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  await ensureShop();
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const category = CATEGORIES.find((c) => c.id === product.category)!;
  const contents = product.contents ? pickProducts(product.contents) : [];
  const related = pickProducts(product.pairsWith).concat(PRODUCTS.filter((p) => p.category === product.category && p.slug !== product.slug && !product.pairsWith.includes(p.slug))).slice(0, 8);

  const specs: [string, string][] = [
    ["Ingredients", product.ingredients],
    ["Type", FORM[product.category] ?? category.name],
    ...(product.heat !== undefined ? ([["Heat", HEAT_LABEL[product.heat]]] as [string, string][]) : []),
    ["Packaging", packaging(product)],
    ["Storage", STORAGE[product.category] ?? "Keep closed in a cool, dry cupboard, away from heat and light."],
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.summary,
          image: product.images.map((i) => absolute(i.src)),
          category: category.name,
          offers: { "@type": "Offer", url: absolute(`/product/${product.slug}`), priceCurrency: BRAND.currency, price: defaultVariant(product).price, availability: soldOut(product) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" },
          ...(product.rating && product.rating.count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating.avg, reviewCount: product.rating.count } } : {}),
        }}
      />
      <TrackView slug={product.slug} />
      <div className="page pt-4">
        <Breadcrumbs trail={[{ label: "Shop", href: "/shop" }, { label: category.name, href: `/category/${category.id}` }, { label: product.name }]} />
      </div>

      <div className="page grid gap-8 py-5 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery key={product.slug} product={product} />
        </div>
        <div>
          <h1 className="h-page">{product.name}</h1>
          {product.local && <p className="local mt-1 text-xl text-muted">{product.local}</p>}
          <p className="lead mt-3">{product.summary}</p>
          <div id="buy" className="mt-5">
            <BuyBox key={product.slug} product={product} />
          </div>
          <ul className="mt-6 space-y-2.5 border-y border-line py-4 text-[0.95rem]">
            {[
              { icon: Truck, text: `Delivery in 3 to 5 working days. Free on orders of ${formatPKR(BRAND.delivery.freeFrom)} or more.` },
              { icon: Banknote, text: "Pay in cash when your parcel arrives." },
              { icon: RotateCcw, text: "Return unopened packs within 7 days." },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ink" strokeWidth={1.7} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Accordion
              items={[
                { title: "Description", open: true, body: product.description.map((p) => <p key={p} className="mb-3 last:mb-0">{p}</p>) },
                {
                  title: "How to use",
                  body: (
                    <ul className="list-disc space-y-1 pl-5">
                      {product.usage.map((u) => (
                        <li key={u}>{u}</li>
                      ))}
                    </ul>
                  ),
                },
                {
                  title: "Details and storage",
                  body: (
                    <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[8rem_1fr]">
                      {specs.map(([term, value]) => (
                        <div key={term} className="contents">
                          <dt className="font-semibold text-ink">{term}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>

      {contents.length > 0 && (
        <section className="section-sm" aria-labelledby="contents-title">
          <div className="page">
            <SectionHeading id="contents-title" title="What is inside" />
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {contents.map((c) => (
                <li key={c.slug}>
                  <Link href={`/product/${c.slug}`} className="group block">
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-lg bg-tile">
                      <Image src={(c.images[1] ?? c.images[0]).src} alt="" fill sizes="(min-width: 1024px) 11rem, 32vw" className={c.images[1] ? "object-cover" : "object-contain"} />
                    </span>
                    <span className="mt-2 block text-sm font-semibold leading-snug group-hover:underline">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section-sm" aria-labelledby="related-title">
        <div className="page">
          <SectionHeading id="related-title" title="Goes well with" />
          <ProductRail products={related} label="related products" />
        </div>
      </section>

      <section className="section-sm" aria-labelledby="reviews-title">
        <div className="page">
          <h2 id="reviews-title" className="h-section">
            Customer reviews
          </h2>
          <ProductReviews slug={product.slug} name={product.name} />
          {!BRAND.live && (
            <div className="mt-4 rounded-xl bg-tile p-6 text-center">
              <p className="font-semibold">There are no reviews yet</p>
              <p className="mt-1 text-muted">Reviews from verified orders will appear here once the store opens.</p>
            </div>
          )}
        </div>
      </section>

      <RecentlyViewed exclude={product.slug} />
      <StickyBuyBar product={product} />
    </>
  );
}
