import { Banknote, PackageCheck, RotateCcw, Truck } from "lucide-react";
import { CONTENT } from "@/data/content";
import { fillTokens } from "@/lib/richtext";

const ICONS = [Banknote, Truck, PackageCheck, RotateCcw];

/** A dark band under the stone hero: the terms of buying, in one line on a wide screen. */
export function TrustBar() {
  return (
    <section aria-label="Why shop here" className="bg-ink text-paper">
      <ul className="page grid grid-cols-2 gap-x-5 gap-y-5 py-6 lg:grid-cols-4 lg:gap-x-10">
        {CONTENT.home.trust.map(({ title, text }, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
          <li key={i} className="flex items-start gap-3.5">
            <Icon className="mt-0.5 h-6 w-6 shrink-0 text-haldi" strokeWidth={1.6} aria-hidden="true" />
            <span>
              <span className="block text-[0.95rem] font-bold leading-snug">{fillTokens(title)}</span>
              <span className="block text-sm leading-snug text-paper/70">{fillTokens(text)}</span>
            </span>
          </li>
          );
        })}
      </ul>
    </section>
  );
}
