import { EntryCard } from "@/components/journal/EntryCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getEntry, type Entry } from "@/data/journal";

const PICKS = ["cardamom-chai", "whole-or-ground", "chicken-karahi"];

export function JournalTeaser() {
  const entries = PICKS.map(getEntry).filter((e): e is Entry => !!e);
  return (
    <section className="section" aria-labelledby="journal-title">
      <div className="page">
        <SectionHeading id="journal-title" title="From the journal" intro="Recipes, and short guides to buying, storing and cooking with spices." href="/journal" linkLabel="All articles" />
        <ul className="grid gap-x-5 gap-y-9 md:grid-cols-3">
          {entries.map((e) => (
            <li key={e.slug}>
              <EntryCard entry={e} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
