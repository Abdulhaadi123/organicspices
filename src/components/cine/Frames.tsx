"use client";

/**
 * A rendered film that plays as you scroll: the frames are drawn on a canvas. They load only when the section is near,
 * coarse steps first, and phones take every second one. With reduced motion or data saving a still picture is shown.
 */
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SEQUENCES, frameSrc, type SequenceName } from "@/data/sequences";
import { cn } from "@/lib/cn";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Connection = { saveData?: boolean };

/** keep in step with the .film rules in globals.css */
const PINNED = "(min-width: 1024px) and (min-height: 600px)";

interface Props {
  name: SequenceName;
  /** which frame to show when nothing moves */
  still?: number;
  eager?: boolean;
  className?: string;
  fit?: "contain" | "cover";
}

export function Frames({ name, still = 0, eager, className, fit = "contain" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { frames, width, height, alt } = SEQUENCES[name];

  useGSAP(
    () => {
      const el = canvas.current;
      const box = root.current;
      const ctx = el?.getContext("2d");
      if (!el || !box || !ctx) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if ((navigator as Navigator & { connection?: Connection }).connection?.saveData) return;

      const step = window.innerWidth < 700 ? 2 : 1;
      const wanted: number[] = [];
      for (let i = 0; i < frames; i += step) wanted.push(i);
      if (wanted[wanted.length - 1] !== frames - 1) wanted.push(frames - 1);

      const images = new Map<number, HTMLImageElement>();
      const state = { progress: 0 };
      let drawn = -1;
      let alive = true;

      const draw = () => {
        const target = state.progress * (frames - 1);
        let best = -1;
        for (const i of images.keys()) if (best < 0 || Math.abs(i - target) < Math.abs(best - target)) best = i;
        if (best < 0 || best === drawn) return;
        const img = images.get(best)!;
        if (el.width !== img.naturalWidth || el.height !== img.naturalHeight) {
          el.width = img.naturalWidth;
          el.height = img.naturalHeight;
        }
        ctx.clearRect(0, 0, el.width, el.height);
        ctx.drawImage(img, 0, 0);
        box.dataset.ready = "true";
        box.dataset.frame = String(best);
        drawn = best;
      };

      // coarse pass first, so scrubbing works almost at once
      const queue: number[] = [];
      for (const gap of [8, 4, 2, 1]) wanted.forEach((f, k) => k % gap === 0 && !queue.includes(f) && queue.push(f));
      queue.splice(1, 0, ...queue.splice(queue.indexOf(wanted[wanted.length - 1]), 1));

      const loadNext = () => {
        const i = queue.shift();
        if (i === undefined || !alive) return;
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (!alive) return;
          images.set(i, img);
          drawn = -1;
          draw();
          loadNext();
        };
        img.onerror = loadNext;
        img.src = frameSrc(name, i);
      };

      const near = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          near.disconnect();
          for (let k = 0; k < 4; k++) loadNext();
        },
        { rootMargin: "120% 0px" }
      );
      near.observe(box);

      // held in place on a large screen: the whole section drives the film. Otherwise the picture passing by does.
      const media = gsap.matchMedia();
      media.add({ pinned: PINNED, flowing: `not all and ${PINNED}` }, (context) => {
        // the band is found in the page: a ref from the parent would not be set yet when this runs
        const section = context.conditions?.pinned ? box.closest<HTMLElement>("[data-film]") : null;
        gsap.to(state, {
          progress: 1,
          ease: "none",
          onUpdate: draw,
          scrollTrigger: section ? { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.35 } : { trigger: box, start: "top 80%", end: "bottom 45%", scrub: 0.35 },
        });
      });

      return () => {
        media.revert();
        alive = false;
        near.disconnect();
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
