import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/content/Article";
import { Accordion } from "@/components/ui/Accordion";

export const metadata: Metadata = { title: "Questions", description: "Answers about ordering, delivery and storing spices." };

const GROUPS = [
  {
    title: "Ordering and payment",
    items: [
      ["Do I need an account to order?", "No. You can check out as a guest. An account only saves your addresses and order history."],
      ["How do I pay?", "In cash when the parcel arrives. Card payment is not yet available."],
      ["Can I change or cancel an order?", "Yes, until it has been dispatched. Contact us with your order number."],
    ],
  },
  {
    title: "Delivery",
    items: [
      ["How long does delivery take?", "Standard delivery takes 3 to 5 working days. Express takes 1 to 2 working days in major cities."],
      ["How do I follow my order?", "Use the track order page with your order number and the mobile number on the order."],
    ],
  },
  {
    title: "Spices and storage",
    items: [
      ["Should I buy whole or ground?", "Whole spices keep their flavour longer and can be ground as needed. Ground spices save time for everyday cooking."],
      ["How long do spices last?", "About 12 months for whole spices and 6 months for ground spices, kept sealed and away from heat and light."],
      ["Are the jars reusable?", "Yes. Wash and dry the jar fully before refilling it."],
    ],
  },
];

export default function Page() {
  return (
    <Article title="Questions" intro="Answers to what customers usually ask before and after ordering." current="/faq" policy>
      {GROUPS.map((g) => (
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
