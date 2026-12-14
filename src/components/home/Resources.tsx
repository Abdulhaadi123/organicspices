import { ArrowRight, BookOpen, ListChecks, Store } from "lucide-react";
import Link from "next/link";

const ITEMS = [
  { icon: BookOpen, title: "Read the journal", text: "Nine short pieces: how to toast spices, make a tadka, keep jars fresh, and cook karahi, tikka and chai.", href: "/journal", cta: "Open the journal" },
  { icon: ListChecks, title: "Look up any spice", text: "Taste, heat and the moment to add each spice, for every jar on the spice shelf.", href: "/guide", cta: "Open the spice guide" },
  { icon: Store, title: "Buying in quantity?", text: "Restaurants, shops, weddings and gift orders can send a list and get a quote.", href: "/wholesale", cta: "Send an enquiry" },
];

export function Resources() {
  return (
    <section className="section-sm" aria-labelledby="resources-title">
      <div className="page">
        <h2 id="resources-title" className="h-section mb-8">
          Not sure where to start?
        </h2>
        <ul className="grid gap-5 md:grid-cols-3">
          {ITEMS.map(({ icon: Icon, title, text, href, cta }) => (
            <li key={href}>
              <Link href={href} className="panel group flex h-full flex-col p-6 transition-colors hover:border-ink/40">
                <Icon className="h-7 w-7 text-chilli" strokeWidth={1.6} aria-hidden="true" />
                <span className="h-sub mt-4 block">{title}</span>
                <span className="mt-2 block text-muted">{text}</span>
                <span className="mt-auto inline-flex items-center gap-2 pt-5 font-display font-bold">
                  {cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
