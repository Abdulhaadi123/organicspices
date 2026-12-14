import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/content/Article";

export const metadata: Metadata = { title: "Returns", description: "How to return or replace an order." };

export default function Page() {
  return (
    <Article title="Returns" intro="If something is wrong with your order, we will replace it or refund you." current="/returns" policy>
      <h2>What can be returned</h2>
      <ul>
        <li>Unopened packs and sets, within 7 days of delivery.</li>
        <li>Damaged, leaking or incorrect items, reported within 48 hours of delivery.</li>
      </ul>
      <p>Everything we sell is food, so we cannot take back a jar, bag or bottle once its seal is broken unless there is a fault with it.</p>
      <h2>How to return an item</h2>
      <p>
        Send us your order number and a photograph through the <Link href="/contact" className="link">contact page</Link>. We will reply with instructions for collection or drop off.
      </p>
      <h2>Refunds</h2>
      <p>Refunds for cash on delivery orders are paid by bank transfer or mobile wallet within 7 working days of the item reaching us.</p>
    </Article>
  );
}
