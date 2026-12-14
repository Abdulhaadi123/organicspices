import Image from "next/image";
import Link from "next/link";

/** The last thing on the page: one clear place to start. */
export function Finale() {
  return (
    <section aria-labelledby="finale-title" className="mt-4 bg-stone">
      <div className="page grid items-center gap-6 py-12 md:grid-cols-[1fr_24rem] md:py-16">
        <div>
          <h2 id="finale-title" className="h-page max-w-[16ch]">
            Start with the masala box
          </h2>
          <p className="lead mt-3 max-w-[48ch] text-ink/80">Seven spices in a steel box with a spoon and a close fitting lid, filled and ready for the stove.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/product/masala-box" className="btn btn-primary">
              See the masala box
            </Link>
            <Link href="/shop" className="btn btn-secondary">
              Shop all products
            </Link>
          </div>
        </div>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[20rem] md:max-w-none">
          <Image src="/products/masala-box.webp" alt="Open steel masala box with seven filled cups" fill sizes="(min-width: 768px) 24rem, 20rem" className="object-contain" />
        </div>
      </div>
    </section>
  );
}
