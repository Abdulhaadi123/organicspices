import type { Metadata } from "next";
import Link from "next/link";
import { EntryCard } from "@/components/journal/EntryCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JOURNAL } from "@/data/journal";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Journal", description: "Guides on buying, storing and cooking with spices, and recipes that use them." };

export default async function JournalPage() {
  await ensureShop();
  const recipes = JOURNAL.filter((e) => e.kind === "Recipe");
  const guides = JOURNAL.filter((e) => e.kind === "Guide");
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Journal" }]} />
      <header className="mt-4 max-w-2xl">
        <h1 className="h-page">Journal</h1>
        <p className="lead mt-3">Short guides on buying, storing and cooking with spices, and recipes that put them to use.</p>
      </header>

      <section aria-labelledby="recipes-title" className="mt-10">
        <h2 id="recipes-title" className="h-section mb-6">
          Recipes
        </h2>
        <ul className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {recipes.map((e, i) => (
            <li key={e.slug}>
              <EntryCard entry={e} priority={i < 2} sizes="(min-width: 1024px) 20rem, (min-width: 640px) 45vw, 100vw" />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="guides-title" className="mt-14">
        <h2 id="guides-title" className="h-section mb-6">
          Guides
        </h2>
        <ul className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((e) => (
            <li key={e.slug}>
              <EntryCard entry={e} />
            </li>
          ))}
        </ul>
      </section>

      <aside className="tile mt-14 flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
        <div>
          <h2 className="h-sub">Looking for one spice in particular?</h2>
          <p className="mt-1 text-muted">The spice guide lists what each one tastes like and when to add it.</p>
        </div>
        <Link href="/guide" className="btn btn-dark">
          Open the spice guide
        </Link>
      </aside>
    </div>
  );
}
