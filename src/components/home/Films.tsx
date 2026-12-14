/** The four scenes between the shelves. Each one shows what its section is about. */
import Link from "next/link";
import { FilmSection } from "./FilmSection";
import { PickList } from "./PickList";

export function WholeSpices() {
  return (
    <FilmSection name="pour" still={22} labelledBy="whole-title">
      <h2 id="whole-title" className="h-section">
        Whole spices
      </h2>
      <p className="mt-3 text-ink/80">Seeds, pods and bark keep their aroma far longer than powder. Toast or crush them just before they go into the pan.</p>
      <PickList slugs={["green-cardamom", "black-pepper", "cloves"]} />
      <Link href="/category/whole" className="btn btn-dark mt-6">
        Shop whole spices
      </Link>
    </FilmSection>
  );
}

export function GroundSpices() {
  return (
    <FilmSection name="spoon" flip still={22} labelledBy="ground-title">
      <h2 id="ground-title" className="h-section">
        Ground spices
      </h2>
      <p className="mt-3 text-ink/80">Colour and aroma fade faster once a spice is ground. Choose a size you will finish within a few months.</p>
      <PickList slugs={["turmeric-powder", "red-chilli-powder", "coriander-powder"]} />
      <Link href="/category/ground" className="btn btn-dark mt-6">
        Shop ground spices
      </Link>
    </FilmSection>
  );
}

const CHAI_STEPS = ["Lightly crush 3 cardamom pods, 2 cloves and a short piece of cinnamon.", "Simmer them in 1 cup of water for 3 minutes.", "Add 2 teaspoons of tea and 1 cup of milk. Simmer until the colour deepens, then strain."];

export function Chai() {
  return (
    <FilmSection name="chai" still={31} labelledBy="chai-title">
      <h2 id="chai-title" className="h-section">
        Chai for two
      </h2>
      <ol className="mt-4 space-y-2.5">
        {CHAI_STEPS.map((step, i) => (
          <li key={step} className="flex gap-3 text-ink/80">
            <span className="tnum font-display font-bold text-chilli-deep" aria-hidden="true">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <PickList slugs={["chai-spice-set", "chai-masala"]} />
      <Link href="/collections/chai" className="btn btn-dark mt-6">
        Shop for chai
      </Link>
    </FilmSection>
  );
}

const STORAGE = [
  ["Close the lid", "Seal the jar straight after use."],
  ["Stand it away from the stove", "A cool, dark cupboard is better than an open shelf."],
  ["Use a dry spoon", "Moisture makes powders clump and spoil."],
] as const;

export function Freshness() {
  return (
    <FilmSection name="jar" flip still={35} labelledBy="storage-title">
      <h2 id="storage-title" className="h-section">
        Keeping spices fresh
      </h2>
      <p className="mt-3 text-ink/80">Air, light, heat and steam are what take the flavour away.</p>
      <dl className="mt-6 border-t border-ink/20">
        {STORAGE.map(([term, text]) => (
          <div key={term} className="border-b border-ink/20 py-3">
            <dt className="font-bold">{term}</dt>
            <dd className="text-sm text-ink/75">{text}</dd>
          </div>
        ))}
      </dl>
      <Link href="/shop" className="btn btn-dark mt-6">
        Shop all spices
      </Link>
    </FilmSection>
  );
}
