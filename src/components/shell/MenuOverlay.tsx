"use client";

/** The full screen menu: every way into the store in large numbered type, with its product beside it. */
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Dialog } from "@/components/ui/Dialog";
import { CATEGORIES, COLLECTIONS } from "@/data/catalog";
import { MENU_LINKS, QUICK_LINKS } from "@/data/nav";
import { getProduct } from "@/data/products";
import { cn } from "@/lib/cn";
import { useUIStore } from "@/store/useUIStore";

export function MenuOverlay() {
  const open = useUIStore((s) => s.menuOpen);
  const setOpen = useUIStore((s) => s.setMenuOpen);
  const pathname = usePathname();
  const [hover, setHover] = useState(0);
  const close = () => setOpen(false);
  const preview = getProduct(MENU_LINKS[hover].preview);

  useEffect(() => setOpen(false), [pathname, setOpen]);

  return (
    <Dialog open={open} onClose={close} kind="full" label="Menu">
      <div className="h-full overflow-y-auto" data-lenis-prevent>
        <div className="page flex min-h-full flex-col pb-6 pt-4">
          <div className="flex items-center justify-between">
            <Link href="/" onClick={close} aria-label="Organic Spices, home">
              <Logo />
            </Link>
            <button type="button" onClick={close} className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 font-display text-sm font-bold text-white">
              Close <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
            <nav aria-label="Primary">
              <ul>
                {MENU_LINKS.map((item, i) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={close} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} className="group flex items-baseline gap-4 py-[0.5svh] sm:gap-7">
                      <span className="eyebrow tnum w-7 shrink-0 text-chilli">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-display font-bold leading-[1.05] tracking-[-0.03em] transition-[translate,color] duration-500 ease-out-expo group-hover:translate-x-3 group-hover:text-chilli" style={{ fontSize: "clamp(1.9rem, min(5.2vw, 6.2svh), 4.2rem)" }}>
                        {item.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <aside className="flex flex-col gap-7">
              <div className="hidden items-end gap-6 lg:flex" aria-hidden="true">
                {preview && (
                  <span className="relative block aspect-[4/5] w-52 shrink-0 overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-ink/5 transition-colors duration-500" style={{ background: preview.wash }}>
                    <Image key={preview.slug} src={preview.images[0].src} alt="" fill sizes="220px" className={cn("object-contain", "rise")} />
                  </span>
                )}
                <p className="voice max-w-[18ch] text-3xl leading-tight text-ink/70">{MENU_LINKS[hover].line}</p>
              </div>
              <div>
                <p className="eyebrow mb-3 text-muted">Shop by</p>
                <ul className="flex flex-wrap gap-2">
                  {[...CATEGORIES.map((c) => ({ label: c.name, href: `/category/${c.id}` })), ...COLLECTIONS.map((c) => ({ label: c.name, href: `/collections/${c.slug}` }))].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={close} className="chip">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          <ul className="flex flex-wrap gap-x-7 gap-y-2 border-t border-line pt-5 text-[0.95rem] font-semibold">
            {QUICK_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={close} className="underline-offset-4 hover:text-chilli hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Dialog>
  );
}
