"use client";

/**
 * The first screen is a table seen from above: the filled masala box in window light with whole spices around it.
 * The box turns as you scroll, and each of its cups can be tapped to price that spice and add it to the bag.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Banknote, Plus, RotateCcw, Truck } from "lucide-react";
import { useAddToBag } from "@/components/product/useActions";
import { BRAND } from "@/data/brand";
import hero from "@/data/hero-box.json";
import { defaultVariant, getProduct } from "@/data/products";
import { cn } from "@/lib/cn";
import { formatPKR } from "@/lib/format";

const PROMISES = [
  { icon: Banknote, text: "Cash on delivery" },
  { icon: Truck, text: `Free delivery over ${formatPKR(BRAND.delivery.freeFrom)}` },
  { icon: RotateCcw, text: "7 day returns" },
];

export function Hero() {
  const [picked, setPicked] = useState(0);
  const section = useRef<HTMLElement>(null);
  const add = useAddToBag();
  const box = getProduct("masala-box")!;
  const boxSize = defaultVariant(box);

  // the box turns a quarter of the way round while the hero scrolls out of view
  useEffect(() => {
    const el = section.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const gone = Math.min(1, Math.max(0, window.scrollY / el.offsetHeight));
      el.style.setProperty("--turn", `${(gone * 96).toFixed(2)}deg`);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={section} aria-labelledby="hero-title" className="hero">
      {/* first in reading order on phones, laid over the clear left side of the table on wide screens */}
      <div className="page pointer-events-none relative z-10 flex flex-col justify-center pt-[calc(var(--header-h)+0.75rem)] sm:pt-[calc(var(--header-h)+1.5rem)] [@media(min-aspect-ratio:11/10)]:absolute [@media(min-aspect-ratio:11/10)]:inset-0 [@media(min-aspect-ratio:11/10)]:mx-auto [@media(min-aspect-ratio:11/10)]:pt-[var(--header-h)]">
        <div className="pointer-events-auto max-w-[30rem] [@media(min-aspect-ratio:11/10)]:max-w-[min(30rem,39vw)]">
          <h1 id="hero-title" className="font-display text-[2.35rem] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[min(7.4vw,3.8rem)] [@media(min-aspect-ratio:11/10)]:text-[clamp(2.6rem,min(5.1vw,10svh),4.9rem)]">Spices for everyday cooking</h1>
          <p className="mt-3 max-w-[40ch] leading-relaxed text-ink/75 sm:mt-4 sm:text-lg">
            Start with our filled masala box: the seven spices most dishes need, in steel.<span className="max-sm:hidden"> Or buy any one of them by the jar.</span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3">
            <button type="button" onClick={() => add(box.slug, boxSize.id)} className="btn btn-primary max-sm:px-4 max-sm:text-[0.9rem] sm:min-h-[3.4rem] sm:px-[1.9rem]">
              Add the box, {formatPKR(boxSize.price)}
            </button>
            <Link href="/shop" className="btn btn-secondary max-sm:px-4 max-sm:text-[0.9rem] sm:min-h-[3.4rem] sm:px-[1.9rem]">
              Shop all spices
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.84rem] font-semibold text-ink/80 max-sm:hidden">
            {PROMISES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="h-[1.15rem] w-[1.15rem] text-chilli" strokeWidth={1.8} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="hero-stage">
        <picture>
          <source media="(min-aspect-ratio: 11/10)" srcSet="/hero/table-wide.webp" />
          <img src="/hero/table-tall.webp" alt="" fetchPriority="high" className="hero-table" />
        </picture>

        <div className="hero-box">
          <div className="set-down h-full w-full">
            <div className="relative h-full w-full" style={{ rotate: "var(--turn, 0deg)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a cut-out layer that must match the table pixel for pixel */}
              <img src="/hero/masala-box.webp" alt="A round steel masala box with seven cups of spice, seen from above" fetchPriority="high" className="h-full w-full" />
              {hero.cups.map((cup, i) => {
                const spice = getProduct(cup.slug)!;
                const size = defaultVariant(spice);
                const on = i === picked;
                return (
                  <div key={cup.slug} className={cn("absolute aspect-square -translate-x-1/2 -translate-y-1/2", on && "z-10")} style={{ left: `${cup.left}%`, top: `${cup.top}%`, width: `${cup.size}%` }}>
                    <button
                      type="button"
                      onClick={() => setPicked(i)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(i)}
                      aria-pressed={on}
                      aria-label={spice.name}
                      className={cn("absolute inset-0 rounded-full transition-shadow duration-300", on ? "shadow-[0_0_0_3px_#fff,0_8px_30px_rgb(40_20_5/0.35)]" : "hover:shadow-[0_0_0_2px_rgb(255_255_255/0.85)]")}
                    />
                    {on && (
                      /* turned back the other way, so the words stay level while the box turns */
                      <div className="pointer-events-none absolute inset-0" style={{ rotate: "calc(var(--turn, 0deg) * -1)" }}>
                        <div className="pointer-events-auto absolute left-1/2 top-[84%] flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full bg-white py-1 pl-3.5 pr-1 shadow-[0_12px_28px_-10px_rgb(40_20_5/0.5)] sm:py-1.5 sm:pl-4 sm:pr-1.5" aria-live="polite">
                          <Link href={`/product/${spice.slug}`} className="leading-tight hover:text-chilli">
                            <span className="block text-[0.82rem] font-bold sm:text-[0.9rem]">{spice.name}</span>
                            <span className="tnum block text-[0.74rem] text-muted sm:text-[0.8rem]">
                              {formatPKR(size.price)} / {size.label}
                            </span>
                          </Link>
                          <button type="button" onClick={() => add(spice.slug, size.id)} aria-label={`Add ${spice.name} to bag`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-chilli text-white hover:bg-chilli-deep sm:h-9 sm:w-9">
                            <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
