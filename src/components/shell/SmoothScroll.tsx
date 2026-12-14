"use client";

/**
 * Lenis smooth scrolling driven by GSAP's ticker. Off on form pages and for reduced motion.
 * Both libraries are loaded after the page is interactive, so they do not hold up the first paint.
 */
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getLenis, setLenis } from "@/lib/scroll";

const CALM_ROUTES = ["/cart", "/checkout", "/order-confirmation"];

export function SmoothScroll() {
  const pathname = usePathname();
  const smooth = !CALM_ROUTES.includes(pathname);

  useEffect(() => {
    if (!smooth || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = () => {};
    let cancelled = false;
    Promise.all([import("lenis"), import("gsap")]).then(([{ default: Lenis }, { gsap }]) => {
      if (cancelled) return;
      const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true, autoRaf: false });
      setLenis(lenis);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      stop = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
      };
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, [smooth]);

  useEffect(() => {
    if (!window.location.hash) getLenis()?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
