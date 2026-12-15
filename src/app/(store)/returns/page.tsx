import type { Metadata } from "next";
import { Article } from "@/components/content/Article";
import { CONTENT } from "@/data/content";
import { RichText, fillTokens } from "@/lib/richtext";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Returns", description: "How to return or replace an order." };

export default async function Page() {
  await ensureShop();
  const page = CONTENT.returns;
  return (
    <Article title="Returns" intro={fillTokens(page.intro)} current="/returns" policy>
      <RichText text={page.body} />
    </Article>
  );
}
