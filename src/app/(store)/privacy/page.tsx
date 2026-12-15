import type { Metadata } from "next";
import { Article } from "@/components/content/Article";
import { CONTENT } from "@/data/content";
import { RichText, fillTokens } from "@/lib/richtext";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Privacy", description: "What information the store keeps and why." };

export default async function Page() {
  await ensureShop();
  const page = CONTENT.privacy;
  return (
    <Article title="Privacy" intro={fillTokens(page.intro)} current="/privacy" policy>
      <RichText text={page.body} />
    </Article>
  );
}
