import type { Metadata } from "next";
import Image from "next/image";
import { WholesaleForm } from "@/components/content/WholesaleForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Bulk and wholesale orders", description: "Buying spices or groceries for a restaurant, shop, wedding or gift order? Send us your list and we will reply with prices." };

const USES = [
  { title: "Restaurants and caterers", text: "Regular supplies of the spices, daal, rice and ghee you use every day, so the same product is always on the shelf." },
  { title: "Shops and groceries", text: "Spices, dry fruits and pantry staples to resell, labelled and sealed the same way as the ones in our own shop." },
  { title: "Weddings, Eid and corporate gifts", text: "Matching jar sets and filled masala boxes in quantity, for guests, staff and clients." },
];

const STEPS = [
  { title: "Send your list", text: "Tell us the spices, the sizes and how much you use in a month." },
  { title: "We reply with prices", text: "You get a quote with delivery details for your city." },
  { title: "Confirm and receive", text: "Once you agree, we pack the order and send it." },
];

export default async function WholesalePage() {
  await ensureShop();
  return (
    <>
      <div className="bg-stone">
        <div className="page grid items-center gap-8 py-10 md:grid-cols-[1fr_22rem]">
          <div>
            <Breadcrumbs trail={[{ label: "Bulk orders" }]} />
            <h1 className="h-page mt-4">Spices in quantity</h1>
            <p className="lead mt-3 max-w-[50ch] text-ink/80">Buying for a restaurant, a shop, a wedding or a gift order? Send us your list and we will reply with prices.</p>
          </div>
          <div className="fade-edges relative mx-auto aspect-[4/5] w-full max-w-[18rem]">
            <Image src="/categories/gifts.webp" alt="Three spice jars laid on stone" fill preload sizes="18rem" className="object-cover" />
          </div>
        </div>
      </div>

      <div className="page section">
        <h2 className="h-section">Who it is for</h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {USES.map((u) => (
            <li key={u.title} className="panel p-5">
              <h3 className="h-sub">{u.title}</h3>
              <p className="mt-2 text-muted">{u.text}</p>
            </li>
          ))}
        </ul>

        <div className="mt-14 grid gap-10 lg:grid-cols-[18rem_1fr]">
          <div>
            <h2 className="h-section">How it works</h2>
            <ol className="mt-5 space-y-5">
              {STEPS.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-ink font-display text-sm font-bold text-white">{i + 1}</span>
                  <span>
                    <span className="block font-bold">{s.title}</span>
                    <span className="block text-muted">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="h-section mb-5">Send an enquiry</h2>
            <WholesaleForm />
          </div>
        </div>
      </div>
    </>
  );
}
