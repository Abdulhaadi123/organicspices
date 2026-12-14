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
    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.13, smoothWheel: true, anchors: true, autoRaf: false });
      setLenis(lenis);
      // one clock for everything that follows the scroll: Lenis moves the page, then ScrollTrigger reads that same position
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      stop = () => {
        lenis.off("scroll", ScrollTrigger.update);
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
