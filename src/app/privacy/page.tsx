import type { Metadata } from "next";
import { Article } from "@/components/content/Article";

export const metadata: Metadata = { title: "Privacy", description: "What information the store keeps and why." };

export default function Page() {
  return (
    <Article title="Privacy" intro="We ask only for what is needed to deliver your order and to answer you." current="/privacy" policy>
      <h2>Information we collect</h2>
      <ul>
        <li>Your name, mobile number and delivery address, to deliver an order.</li>
        <li>Your email address, if you give it, for receipts and for the newsletter if you subscribe.</li>
        <li>What you ordered, to handle returns and show your order history.</li>
      </ul>
      <h2>How it is used</h2>
      <p>Your details are shared with the delivery company that brings your parcel. They are not sold or rented to anyone.</p>
      <h2>On your device</h2>
      <p>Your bag, wishlist and recently viewed products are stored in your browser so they are still there when you come back. Clearing your browser data removes them.</p>
      <h2>Your choices</h2>
      <p>You can ask for a copy of your information or ask us to delete it by using the contact page.</p>
    </Article>
  );
}
