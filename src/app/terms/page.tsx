import type { Metadata } from "next";
import { Article } from "@/components/content/Article";

export const metadata: Metadata = { title: "Terms", description: "The terms that apply when you shop here." };

export default function Page() {
  return (
    <Article title="Terms" intro="These terms apply when you place an order with us." current="/terms" policy>
      <h2>Orders</h2>
      <p>An order is accepted once we confirm it by phone or message. We may decline an order if an item is out of stock or the delivery address cannot be served.</p>
      <h2>Prices</h2>
      <p>Prices are in Pakistani rupees. The price shown at checkout is the price you pay, including any delivery charge listed there.</p>
      <h2>Products</h2>
      <p>Spices are natural products. Colour, size and aroma can differ a little between batches. Product pictures are computer renderings and show the packaging and contents for guidance.</p>
      <h2>Allergies</h2>
      <p>Read the ingredient list before using a blend. Contact us if you need to know more about how a product is handled.</p>
    </Article>
  );
}
