import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/content/Article";
import { Accordion } from "@/components/ui/Accordion";
import { CONTENT } from "@/data/content";
import { fillTokens } from "@/lib/richtext";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Questions", description: "Answers about ordering, delivery and storing spices." };


export default async function Page() {
  await ensureShop();
  return (
    <Article title="Questions" intro="Answers to what customers usually ask before and after ordering." current="/faq" policy>
      {CONTENT.faq.groups.map((g) => (
        <section key={g.title}>
          <h2>{g.title}</h2>
          <Accordion items={g.items.map((i) => ({ title: i.q, body: fillTokens(i.a) }))} />
        </section>
      ))}
      <p className="mt-8">
        Still need help? <Link href="/contact" className="link">Contact us</Link>.
      </p>
    </Article>
  );
}
