import type { Metadata } from "next";
import { Article } from "@/components/content/Article";
import { BRAND } from "@/data/brand";
import { formatPKR } from "@/lib/format";

export const metadata: Metadata = { title: "Delivery", description: "Delivery charges and times." };

export default function Page() {
  const d = BRAND.delivery;
  return (
    <Article title="Delivery" intro="We deliver across Pakistan. Payment is in cash when the parcel arrives." current="/shipping" policy>
      <h2>Charges and times</h2>
      <ul>
        <li>Standard delivery: {formatPKR(d.standard)}, 3 to 5 working days.</li>
        <li>Standard delivery is free on orders of {formatPKR(d.freeFrom)} or more.</li>
        <li>Express delivery: {formatPKR(d.express)}, 1 to 2 working days in major cities.</li>
      </ul>
      <h2>Before dispatch</h2>
      <p>We call or message the mobile number on the order to confirm it. An order that cannot be confirmed is held for two days and then cancelled.</p>
      <h2>On arrival</h2>
      <p>Check that the parcel is sealed before you pay. If a jar or bottle is broken, a bag is torn or an item is missing, tell us within 48 hours with a photograph and we will replace it.</p>
    </Article>
  );
}
