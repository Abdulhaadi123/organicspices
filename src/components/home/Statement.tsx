/** One sentence set large on a red band, with the food itself standing in for words. */
import Image from "next/image";
import Link from "next/link";

function Bowl({ src }: { src: string }) {
  return (
    <span aria-hidden="true" className="relative mx-[0.1em] inline-block h-[0.8em] w-[1.75em] overflow-hidden rounded-full align-[-0.06em] shadow-[0_0_0_0.045em_rgb(248_245_239/0.9)]">
      <Image src={src} alt="" fill sizes="12rem" className="object-cover" />
    </span>
  );
}

export function Statement() {
  return (
    <section aria-labelledby="statement-title" className="bg-chilli text-paper">
      <div className="page py-[clamp(4rem,9vw,8.5rem)]">
        <h2 id="statement-title" className="max-w-[21ch] font-display text-[clamp(2.2rem,6.1vw,5.9rem)] font-extrabold leading-[1.04] tracking-[-0.038em] sm:max-w-[23ch]">
          Spices for the pot, <Bowl src="/products/turmeric-powder-bowl.webp" /> daal and rice for the table, <Bowl src="/products/masoor-daal-bowl.webp" /> ghee and dry fruits for the day. <Bowl src="/products/almonds-bowl.webp" />
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-4 lg:mt-14">
          <Link href="/shop" className="inline-flex min-h-[3.4rem] items-center rounded-md bg-paper px-8 font-bold text-ink transition-colors hover:bg-ink hover:text-paper">
            Shop all products
          </Link>
          <Link href="/collections" className="font-semibold underline decoration-paper/60 underline-offset-[0.35em] hover:decoration-paper">
            Shop by what you cook
          </Link>
        </div>
      </div>
    </section>
  );
}
