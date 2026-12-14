import { Banknote, PackageCheck, RotateCcw, Truck } from "lucide-react";
import { BRAND } from "@/data/brand";
import { formatPKR } from "@/lib/format";

const ITEMS = [
  { icon: Banknote, title: "Cash on delivery", text: "Pay when your parcel arrives" },
  { icon: Truck, title: "Free delivery", text: `On orders of ${formatPKR(BRAND.delivery.freeFrom)} or more` },
  { icon: PackageCheck, title: "Sealed glass jars", text: "Reusable, with a brass finish lid" },
  { icon: RotateCcw, title: "7 day returns", text: "On unopened jars" },
];

/** A dark band under the stone hero: the terms of buying, in one line on a wide screen. */
export function TrustBar() {
  return (
    <section aria-label="Why shop here" className="bg-ink text-paper">
      <ul className="page grid grid-cols-2 gap-x-5 gap-y-5 py-6 lg:grid-cols-4 lg:gap-x-10">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3.5">
            <Icon className="mt-0.5 h-6 w-6 shrink-0 text-haldi" strokeWidth={1.6} aria-hidden="true" />
            <span>
              <span className="block text-[0.95rem] font-bold leading-snug">{title}</span>
              <span className="block text-sm leading-snug text-paper/70">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
