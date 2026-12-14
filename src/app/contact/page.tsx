import type { Metadata } from "next";
import { Article } from "@/components/content/Article";
import { ContactForm } from "@/components/content/ContactForm";

export const metadata: Metadata = { title: "Contact us", description: "Questions about an order or a product." };

export default function Page() {
  return (
    <Article title="Contact us" intro="Ask about an order, a product or a larger gift order. We reply within two working days." current="/contact">
      <ContactForm />
    </Article>
  );
}
