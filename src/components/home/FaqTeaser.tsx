import Link from "next/link";
import { Accordion } from "@/components/ui/Accordion";
import { CONTENT } from "@/data/content";
import { fillTokens } from "@/lib/richtext";

const PICKS = ["How do I pay?", "How long does delivery take?", "Should I buy whole or ground?", "How long do spices last?", "Are the jars reusable?"];

/** Five questions for the home page: the usual picks when they are still there, then one from each group in turn. */
function pick() {
  const all = CONTENT.faq.groups.flatMap((g) => g.items);
  const chosen = all.filter((i) => PICKS.includes(i.q));
  const rest = CONTENT.faq.groups.map((g) => g.items.filter((i) => !chosen.includes(i)));
  for (let round = 0; chosen.length < 5 && rest.some((r) => r.length > round); round++) {
    for (const group of rest) if (chosen.length < 5 && group[round]) chosen.push(group[round]);
  }
  return chosen.slice(0, 5).map((i) => ({ title: i.q, body: fillTokens(i.a) }));
}

export function FaqTeaser() {
  const items = pick();
  return (
    <section className="section" aria-labelledby="faq-title">
      <div className="page grid gap-8 lg:grid-cols-[22rem_1fr] lg:gap-16">
        <div>
          <h2 id="faq-title" className="h-section">
            Common questions
          </h2>
          <p className="lead mt-3">Payment, delivery and keeping spices fresh.</p>
          <Link href="/faq" className="btn btn-secondary mt-6">
            All questions
          </Link>
        </div>
        <Accordion items={items} />
      </div>
    </section>
  );
}
