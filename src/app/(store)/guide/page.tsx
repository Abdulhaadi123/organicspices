import type { Metadata } from "next";
import Link from "next/link";
import { GuideList } from "@/components/content/GuideList";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TIMELINE } from "@/data/guide";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Spice guide", description: "What each spice tastes like, when to add it to the pan and how much heat to expect." };

export default async function GuidePage() {
  await ensureShop();
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Spice guide" }]} />
      <header className="mt-4 max-w-2xl">
        <h1 className="h-page">Spice guide</h1>
        <p className="lead mt-3">What each spice tastes like, when it goes into the pan and how much heat to expect. Choose a spice to see its jar and sizes.</p>
      </header>

      <section aria-labelledby="order-title" className="mt-10">
        <h2 id="order-title" className="h-section">
          The order spices go into a pot
        </h2>
        <ol className="mt-5 grid gap-5 md:grid-cols-3">
          {TIMELINE.map((t, i) => (
            <li key={t.title} className="panel p-5">
              <p className="font-display text-sm font-bold text-chilli">Step {i + 1}</p>
              <h3 className="h-sub mt-1">{t.title}</h3>
              <p className="mt-2 text-muted">{t.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="all-title" className="mt-14">
        <h2 id="all-title" className="h-section mb-6">
          Every spice on the shelf
        </h2>
        <GuideList />
      </section>

      <p className="mt-12 text-muted">
        Not sure whether to buy whole or ground? Read <Link href="/journal/whole-or-ground" className="link">how to choose</Link>, or <Link href="/journal/how-to-store-spices" className="link">how to keep them fresh</Link>.
      </p>
    </div>
  );
}
