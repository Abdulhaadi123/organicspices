import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/content/Article";
import { Accordion } from "@/components/ui/Accordion";
import { FAQ_GROUPS } from "@/data/faq";

export const metadata: Metadata = { title: "Questions", description: "Answers about ordering, delivery and storing spices." };


export default function Page() {
  return (
    <Article title="Questions" intro="Answers to what customers usually ask before and after ordering." current="/faq" policy>
      {FAQ_GROUPS.map((g) => (
        <section key={g.title}>
          <h2>{g.title}</h2>
          <Accordion items={g.items.map(([title, body]) => ({ title, body }))} />
        </section>
      ))}
      <p className="mt-8">
        Still need help? <Link href="/contact" className="link">Contact us</Link>.
      </p>
    </Article>
  );
}
