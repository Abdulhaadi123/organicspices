import type { Metadata } from "next";
import { Article } from "@/components/content/Article";
import { CONTENT } from "@/data/content";
import { RichText, fillTokens } from "@/lib/richtext";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Delivery", description: "Delivery charges and times." };

export default async function Page() {
  await ensureShop();
  const page = CONTENT.shipping;
  return (
    <Article title="Delivery" intro={fillTokens(page.intro)} current="/shipping" policy>
      <RichText text={page.body} />
    </Article>
  );
}
