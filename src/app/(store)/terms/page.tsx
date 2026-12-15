import type { Metadata } from "next";
import { Article } from "@/components/content/Article";
import { CONTENT } from "@/data/content";
import { RichText, fillTokens } from "@/lib/richtext";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Terms", description: "The terms that apply when you shop here." };

export default async function Page() {
  await ensureShop();
  const page = CONTENT.terms;
  return (
    <Article title="Terms" intro={fillTokens(page.intro)} current="/terms" policy>
      <RichText text={page.body} />
    </Article>
  );
}
