"use client";

/**
 * The first screen is a table seen from above: the filled masala box in window light with whole spices around it.
 * On a wide screen the section holds still while you scroll and only the box turns, then the page carries on.
 * On a phone it is not held: the box turns as the section scrolls away. Each cup can be tapped to price that spice.
 */
import Link from "next/link";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Banknote, Plus, RotateCcw, Truck } from "lucide-react";
import { useAddToBag } from "@/components/product/useActions";
import { BRAND } from "@/data/brand";
import { CONTENT } from "@/data/content";
import hero from "@/data/hero-box.json";
import { defaultVariant, getProduct } from "@/data/products";
import { cn } from "@/lib/cn";
import { formatPKR } from "@/lib/format";
import { fillTokens } from "@/lib/richtext";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** keep in step with the .hero-track rules in globals.css */
const HELD = "(min-aspect-ratio: 11/10) and (min-height: 36rem)";

/** The three short promises under the buttons. Built when drawn, because the delivery terms can change. */
const promises = () => [
  { icon: Banknote, text: "Cash on delivery" },
  { icon: Truck, text: BRAND.delivery.freeFrom > 0 ? `Free delivery over ${formatPKR(BRAND.delivery.freeFrom)}` : "Delivery across Pakistan" },
  { icon: RotateCcw, text: `${BRAND.returnDays} day returns` },
];

export function Hero() {
  const [picked, setPicked] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const turner = useRef<HTMLDivElement>(null);
  const add = useAddToBag();
  const box = getProduct("masala-box")!;
  const boxSize = defaultVariant(box);
  const heroText = fillTokens(CONTENT.home.heroText);
  const sentences = heroText.split(/(?<=[.!?])\s+/);

  // the box turns and grows a little as you scroll. Two custom properties are all that change, once per frame.
  useGSAP(
    () => {
      const holder = track.current;
      const box = turner.current;
      if (!holder || !box) return;
      const media = gsap.matchMedia();
      media.add({ held: HELD, calm: "(prefers-reduced-motion: no-preference)" }, (context) => {
        const { held, calm } = context.conditions as {
          held: boolean;
          calm: boolean;
        };
        if (!calm) return;
        const turn = held ? 150 : 96;
        const grow = held ? 0.05 : 0;
        const apply = (p: number) => {
          box.style.setProperty("--turn", `${(p * turn).toFixed(2)}deg`);
          box.style.setProperty("--grow", (1 + p * grow).toFixed(4));
        };
        const trigger = ScrollTrigger.create(
          held
            ? {
                trigger: holder,
                start: "top top",
                end: "bottom bottom",
                onUpdate: (self) => apply(self.progress),
                onRefresh: (self) => apply(self.progress),
              }
            : {
                trigger: holder,
                start: "top top",
                end: "bottom top",
                onUpdate: (self) => apply(self.progress),
                onRefresh: (self) => apply(self.progress),
              },
        );
        return () => {
          trigger.kill();
          box.style.removeProperty("--turn");
          box.style.removeProperty("--grow");
        };
      });
      return () => media.revert();
    },
    { scope: track },
  );

  return (
    <div ref={track} className="hero-track">
      <section aria-labelledby="hero-title" className="hero">
        {/* first in reading order on phones, laid over the clear left side of the table on wide screens */}
        <div className="page pointer-events-none relative z-10 flex flex-col justify-center pt-[calc(var(--header-h)+0.75rem)] sm:pt-[calc(var(--header-h)+1.5rem)] [@media(min-aspect-ratio:11/10)]:absolute [@media(min-aspect-ratio:11/10)]:inset-0 [@media(min-aspect-ratio:11/10)]:mx-auto [@media(min-aspect-ratio:11/10)]:pt-[var(--header-h)]">
          <div className="pointer-events-auto max-w-[30rem] [@media(min-aspect-ratio:11/10)]:max-w-[min(30rem,39vw)]">
            <h1
              id="hero-title"
              className="font-display text-[2.35rem] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[min(7.4vw,3.8rem)] [@media(min-aspect-ratio:11/10)]:text-[clamp(2.6rem,min(5.1vw,10svh),4.9rem)]"
            >
              {fillTokens(CONTENT.home.heroTitle)}
            </h1>
            <p className="mt-3 max-w-[40ch] leading-relaxed text-ink/75 sm:mt-4 sm:text-lg">
              {sentences.length > 2 ? sentences.slice(0, -1).join(" ") : heroText}
              {sentences.length > 2 && <span className="max-sm:hidden"> {sentences[sentences.length - 1]}</span>}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3">
              <button type="button" onClick={() => add(box.slug, boxSize.id)} className="btn btn-primary max-sm:px-4 max-sm:text-[0.9rem] sm:min-h-[3.4rem] sm:px-[1.9rem]">
                Add the box, {formatPKR(boxSize.price)}
              </button>
              <Link href="/shop" className="btn btn-secondary max-sm:px-4 max-sm:text-[0.9rem] sm:min-h-[3.4rem] sm:px-[1.9rem]">
                Shop all products
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.84rem] font-semibold text-ink/80 max-sm:hidden">
              {promises().map(({ icon: Icon, text }) => (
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
              <div ref={turner} className="hero-turn relative h-full w-full" style={{ rotate: "var(--turn, 0deg)", scale: "var(--grow, 1)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a cut-out layer that must match the table pixel for pixel */}
                <img src="/hero/masala-box.webp" alt="A round steel masala box with seven cups of spice, seen from above" fetchPriority="high" className="h-full w-full" />
                {hero.cups.map((cup, i) => {
                  const spice = getProduct(cup.slug)!;
                  const size = defaultVariant(spice);
                  const on = i === picked;
                  return (
                    <div
                      key={cup.slug}
                      className={cn("absolute aspect-square -translate-x-1/2 -translate-y-1/2", on && "z-10")}
                      style={{
                        left: `${cup.left}%`,
                        top: `${cup.top}%`,
                        width: `${cup.size}%`,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setPicked(i)}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(i)}
                        aria-pressed={on}
                        aria-label={spice.name}
                        className={cn(
                          "absolute inset-0 rounded-full transition-shadow duration-300",
                          on ? "shadow-[0_0_0_3px_#fff,0_8px_30px_rgb(40_20_5/0.35)]" : "hover:shadow-[0_0_0_2px_rgb(255_255_255/0.85)]",
                        )}
                      />
                      {on && (
                        /* turned back the other way, so the words stay level while the box turns */
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            rotate: "calc(var(--turn, 0deg) * -1)",
                            scale: "calc(1 / var(--grow, 1))",
                          }}
                        >
                          <div
                            className="pointer-events-auto absolute left-1/2 top-[84%] flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full bg-white py-1 pl-3.5 pr-1 shadow-[0_12px_28px_-10px_rgb(40_20_5/0.5)] sm:py-1.5 sm:pl-4 sm:pr-1.5"
                            aria-live="polite"
                          >
                            <Link href={`/product/${spice.slug}`} className="leading-tight hover:text-chilli">
                              <span className="block text-[0.82rem] font-bold sm:text-[0.9rem]">{spice.name}</span>
                              <span className="tnum block text-[0.74rem] text-muted sm:text-[0.8rem]">
                                {formatPKR(size.price)} / {size.label}
                              </span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => add(spice.slug, size.id)}
                              aria-label={`Add ${spice.name} to bag`}
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-chilli text-white hover:bg-chilli-deep sm:h-9 sm:w-9"
                            >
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
    </div>
  );
}
