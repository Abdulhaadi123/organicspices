"use client";

/**
 * A rendered film that plays as you scroll, drawn on a canvas.
 *
 * Why it does not stall: every frame is fetched and decoded ahead of time (off the main thread, as an ImageBitmap), so
 * drawing one while you scroll is a plain copy and never waits for a decode. Frames load when the section is still a
 * couple of screens away, and are let go again once it is far behind, so only the scenes near you use memory.
 * There is one layer of smoothing (Lenis); the film follows the scroll position exactly, with no extra delay of its own.
 * Phones take every second frame. With reduced motion or data saving a still picture is shown.
 */
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SEQUENCES, frameSrc, type SequenceName } from "@/data/sequences";
import { cn } from "@/lib/cn";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Connection = { saveData?: boolean };
type Picture = ImageBitmap | HTMLImageElement;

/** keep in step with the .film rules in globals.css */
const PINNED = "(min-width: 1024px) and (min-height: 600px)";
/** the film ends at this share of the held scroll, then rests on its last frame until the page moves on */
const PLAY = 0.92;
const PARALLEL = 4;

interface Props {
  name: SequenceName;
  /** which frame to show when nothing moves */
  still?: number;
  eager?: boolean;
  className?: string;
  fit?: "contain" | "cover";
}

async function fetchPicture(src: string): Promise<Picture> {
  if (typeof createImageBitmap === "function") {
    const response = await fetch(src);
    if (!response.ok) throw new Error(String(response.status));
    return createImageBitmap(await response.blob());
  }
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

const sizeOf = (p: Picture) => (p instanceof HTMLImageElement ? { w: p.naturalWidth, h: p.naturalHeight } : { w: p.width, h: p.height });

export function Frames({ name, still = 0, eager, className, fit = "contain" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { frames, width, height, alt } = SEQUENCES[name];

  useGSAP(
    () => {
      const el = canvas.current;
      const box = root.current;
      const ctx = el?.getContext("2d", { alpha: false });
      if (!el || !box || !ctx) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if ((navigator as Navigator & { connection?: Connection }).connection?.saveData) return;

      const step = window.innerWidth < 700 ? 2 : 1;
      const wanted: number[] = [];
      for (let i = 0; i < frames; i += step) wanted.push(i);
      if (wanted[wanted.length - 1] !== frames - 1) wanted.push(frames - 1);

      const store = new Map<number, Picture>();
      const state = { progress: 0 };
      let drawn = -1;
      let alive = true;
      let near = false;

      const draw = () => {
        if (!store.size) return;
        const target = Math.min(1, state.progress / PLAY) * (frames - 1);
        let best = -1;
        let gap = Infinity;
        for (const i of store.keys()) {
          const d = Math.abs(i - target);
          if (d < gap) {
            gap = d;
            best = i;
          }
        }
        if (best === drawn) return;
        const picture = store.get(best)!;
        const { w, h } = sizeOf(picture);
        if (el.width !== w || el.height !== h) {
          el.width = w;
          el.height = h;
        }
        ctx.drawImage(picture, 0, 0);
        box.dataset.ready = "true";
        box.dataset.frame = String(best);
        drawn = best;
      };

      /** coarse frames first, so scrubbing works almost at once while the rest arrive */
      const order = () => {
        const queue: number[] = [];
        for (const gapSize of [8, 4, 2, 1]) wanted.forEach((f, k) => k % gapSize === 0 && !queue.includes(f) && queue.push(f));
        queue.splice(1, 0, ...queue.splice(queue.indexOf(wanted[wanted.length - 1]), 1));
        return queue.filter((f) => !store.has(f));
      };

      const load = () => {
        const queue = order();
        const pump = async () => {
          for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
            if (!alive || !near) return;
            try {
              const picture = await fetchPicture(frameSrc(name, i));
              if (!alive || !near) {
                if (!(picture instanceof HTMLImageElement)) picture.close();
                return;
              }
              store.set(i, picture);
              box.dataset.loaded = String(store.size);
              drawn = -1;
              draw();
            } catch {
              /* a frame that fails is skipped: the nearest one that did load stands in for it */
            }
          }
        };
        for (let k = 0; k < PARALLEL; k++) void pump();
      };

      const release = () => {
        for (const picture of store.values()) if (!(picture instanceof HTMLImageElement)) picture.close();
        store.clear();
        drawn = -1;
        box.dataset.loaded = "0";
      };

      // load a couple of screens ahead of the section, let go once it is well behind
      const approach = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !near) {
            near = true;
            load();
          }
        },
        { rootMargin: "260% 0px" }
      );
      const leave = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting && near) {
            near = false;
            release();
          }
        },
        { rootMargin: "420% 0px" }
      );
      approach.observe(box);
      leave.observe(box);

      // held in place on a large screen: the whole section drives the film. Otherwise the picture passing by does.
      const media = gsap.matchMedia();
      media.add({ pinned: PINNED, flowing: `not all and ${PINNED}` }, (context) => {
        // the band is found in the page: a ref from the parent would not be set yet when this runs
        const section = context.conditions?.pinned ? box.closest<HTMLElement>("[data-film]") : null;
        gsap.to(state, {
          progress: 1,
          ease: "none",
          onUpdate: draw,
          scrollTrigger: section ? { trigger: section, start: "top top", end: "bottom bottom", scrub: true } : { trigger: box, start: "top 85%", end: "bottom 40%", scrub: true },
        });
      });

      return () => {
        media.revert();
        alive = false;
        approach.disconnect();
        leave.disconnect();
        release();
      };
    },
    { scope: root, dependencies: [name] }
  );

  const shape = fit === "cover" ? "object-cover" : "object-contain";
  return (
    <div ref={root} className={cn("group/frames relative", className)} role="img" aria-label={alt} data-sequence={name}>
      {/* the opening frame until the film is ready; with reduced motion, the frame that tells the most */}
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={frameSrc(name, still)} />
        <img src={frameSrc(name, 0)} alt="" width={width} height={height} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className={cn("absolute inset-0 h-full w-full group-data-[ready=true]/frames:invisible", shape)} />
      </picture>
      <canvas ref={canvas} aria-hidden="true" className={cn("invisible absolute inset-0 h-full w-full group-data-[ready=true]/frames:visible", shape)} />
    </div>
  );
}
