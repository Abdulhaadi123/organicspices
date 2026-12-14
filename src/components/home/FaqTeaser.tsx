import Link from "next/link";
import { Accordion } from "@/components/ui/Accordion";
import { FAQ_GROUPS } from "@/data/faq";

const PICKS = ["How do I pay?", "How long does delivery take?", "Should I buy whole or ground?", "How long do spices last?", "Are the jars reusable?"];

export function FaqTeaser() {
  const items = FAQ_GROUPS.flatMap((g) => g.items).filter(([q]) => PICKS.includes(q)).map(([title, body]) => ({ title, body }));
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
