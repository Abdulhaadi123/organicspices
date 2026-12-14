"use client";

/**
 * The header row with its drop-down panels, built the way the Baddie store does it: hover or click an item and a wide
 * rounded sheet opens under the header with ways in, counts and two products. Escape, a click outside or a page change
 * closes it.
 */
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CATEGORIES, COLLECTIONS, inCategory } from "@/data/catalog";
import { HEADER_NAV, PLAIN_NAV, type MegaId } from "@/data/nav";
import { PRODUCTS, defaultVariant, onSale, pickProducts, type CategoryId, type Product } from "@/data/products";
import { formatPKR } from "@/lib/format";
import { cn } from "@/lib/cn";

function Col({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-3 border-b border-line px-3 pb-3 text-muted">{title}</p>
      <ul className="grid gap-0.5">{children}</ul>
    </div>
  );
}

function Item({ href, label, hint, count }: { href: string; label: string; hint?: string; count?: number }) {
  return (
    <li>
      <Link href={href} className="group flex items-start justify-between gap-4 rounded-2xl px-3 py-2.5 hover:bg-ink/5">
        <span className="min-w-0">
          <span className="block font-display text-[0.98rem] font-bold leading-snug group-hover:text-chilli">{label}</span>
          {hint && <span className="mt-0.5 block max-w-[30ch] text-[0.8rem] leading-snug text-muted">{hint}</span>}
        </span>
        {count !== undefined && <span className="tnum mt-0.5 shrink-0 rounded-full bg-ink/[0.06] px-2 py-0.5 text-xs text-muted">{count}</span>}
      </Link>
    </li>
  );
}

function Feature({ product }: { product: Product }) {
  const v = defaultVariant(product);
  return (
    <li>
      <Link href={`/product/${product.slug}`} className="group block">
        <span className="relative block aspect-[4/5] overflow-hidden rounded-[1.25rem] shadow-paper ring-1 ring-ink/5" style={{ background: product.wash }}>
          <Image src={product.images[0].src} alt="" fill sizes="220px" className="object-contain transition-transform duration-700 ease-out-expo group-hover:scale-105" />
        </span>
        <span className="mt-3 block px-1">
          <span className="block font-display text-[1.02rem] font-bold leading-tight">{product.name}</span>
          <span className="tnum mt-1 block text-sm text-muted">
            {formatPKR(v.price)} · {v.label}
          </span>
        </span>
      </Link>
    </li>
  );
}

function Sheet({ children, features, featureTitle, foot }: { children: ReactNode; features: string[]; featureTitle: string; foot: { href: string; label: string }[] }) {
  return (
    <>
      <div className="grid grid-cols-[1fr_1fr_1fr_minmax(0,1.15fr)] gap-8 px-8 py-8 xl:gap-12 xl:px-10">
        {children}
        <div>
          <p className="eyebrow mb-4 border-b border-line pb-3 text-muted">{featureTitle}</p>
          <ul className="grid grid-cols-2 gap-4">
            {pickProducts(features).map((p) => (
              <Feature key={p.slug} product={p} />
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t border-line bg-mist/70 px-10 py-4 text-sm">
        {foot.map((f) => (
          <Link key={f.href} href={f.href} className="group inline-flex items-center gap-2 font-display font-bold hover:text-chilli">
            {f.label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </>
  );
}

const productItems = (list: Product[]) => list.slice(0, 6).map((p) => <Item key={p.slug} href={`/product/${p.slug}`} label={p.name} hint={p.local} />);

const FEATURES: Record<CategoryId, string[]> = {
  whole: ["green-cardamom", "star-anise"],
  ground: ["turmeric-powder", "red-chilli-powder"],
  blends: ["garam-masala", "chai-masala"],
  gifts: ["masala-box", "whole-spice-set"],
};

function CategoryPanel({ id }: { id: "whole" | "ground" | "blends" }) {
  const category = CATEGORIES.find((c) => c.id === id)!;
  const list = inCategory(id);
  const gifts = inCategory("gifts");
  return (
    <Sheet features={FEATURES[id]} featureTitle="Popular picks" foot={[{ href: `/category/${id}`, label: `Shop all ${category.name.toLowerCase()}` }, { href: "/shop", label: "All products" }]}>
      <Col title={category.name}>
        <Item href={`/category/${id}`} label={`All ${category.name.toLowerCase()}`} hint={category.short} count={list.length} />
        {productItems(list.slice(0, 4))}
      </Col>
      <Col title="Also here">{list.length > 4 ? productItems(list.slice(4)) : productItems(PRODUCTS.filter((p) => p.category === "blends" && p.category !== id))}</Col>
      <Col title="Sets">{gifts.map((p) => <Item key={p.slug} href={`/product/${p.slug}`} label={p.name} />)}</Col>
    </Sheet>
  );
}

function ShopPanel() {
  return (
    <Sheet features={["masala-box", "green-cardamom"]} featureTitle="Featured" foot={[{ href: "/shop", label: "All products" }, { href: "/shop?offers=1", label: "Current offers" }, { href: "/track-order", label: "Track an order" }]}>
      <Col title="Shop by">
        <Item href="/shop" label="All products" hint="The whole shelf, filtered your way." count={PRODUCTS.length} />
        {CATEGORIES.slice(0, 3).map((c) => (
          <Item key={c.id} href={`/category/${c.id}`} label={c.name} hint={c.short} count={inCategory(c.id).length} />
        ))}
      </Col>
      <Col title="Cooking">
        {COLLECTIONS.map((c) => (
          <Item key={c.slug} href={`/collections/${c.slug}`} label={c.name} hint={c.summary} count={c.products.length} />
        ))}
      </Col>
      <Col title="Sets and offers">
        <Item href="/category/gifts" label="Gift sets" count={inCategory("gifts").length} />
        <Item href="/shop?offers=1" label="On offer" count={PRODUCTS.filter(onSale).length} />
      </Col>
    </Sheet>
  );
}

function CollectionsPanel() {
  return (
    <>
      <ul className="grid grid-cols-4 gap-6 px-10 py-9">
        {COLLECTIONS.map((c) => (
          <li key={c.slug}>
            <Link href={`/collections/${c.slug}`} className="group block">
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[1.25rem] shadow-paper ring-1 ring-ink/5" style={{ background: c.wash }}>
                <Image src={c.image} alt="" fill sizes="300px" className="object-contain py-2 transition-transform duration-700 ease-out-expo group-hover:scale-105" />
              </span>
              <span className="mt-3 block font-display text-[1.1rem] font-bold leading-tight group-hover:text-chilli">{c.name}</span>
              <span className="mt-1 block text-[0.82rem] text-muted">{c.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="border-t border-line bg-mist/70 px-10 py-4 text-sm">
        <Link href="/collections" className="group inline-flex items-center gap-2 font-display font-bold hover:text-chilli">
          All collections <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}

const panel = (id: MegaId) => (id === "shop" ? <ShopPanel /> : id === "collections" ? <CollectionsPanel /> : <CategoryPanel id={id} />);

export function HeaderNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState<MegaId | null>(null);
  const [mounted, setMounted] = useState<ReadonlySet<MegaId>>(new Set());
  const root = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = (id: MegaId) => {
    window.clearTimeout(timer.current);
    setOpen(id);
    setMounted((s) => (s.has(id) ? s : new Set(s).add(id)));
  };
  const hideSoon = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(null), 170);
  };

  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    setOpen(null);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    const onScroll = () => setOpen(null);
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  return (
    <nav ref={root} aria-label="Main" className="hidden min-w-0 min-[1100px]:block">
      <ul className="flex items-center justify-center gap-0.5">
        {HEADER_NAV.map((item) => {
          const isOpen = open === item.id;
          return (
            <li key={item.id} onPointerEnter={(e) => e.pointerType === "mouse" && show(item.id)} onPointerLeave={(e) => e.pointerType === "mouse" && hideSoon()}>
              <div className={cn("flex items-center rounded-full hover:bg-ink/[0.06]", isOpen && "bg-ink/[0.06]")}>
                <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={cn("inline-flex h-10 items-center whitespace-nowrap rounded-full pl-3.5 pr-1 font-display text-[0.92rem] font-bold", isOpen && "text-chilli")}>
                  {item.label}
                </Link>
                {/* hover has already opened it for a mouse, so only the keyboard or a finger toggles it */}
                <button type="button" onClick={(e) => (isOpen && e.detail === 0 ? setOpen(null) : show(item.id))} aria-expanded={isOpen} aria-controls={`mega-${item.id}`} aria-label={`${isOpen ? "Close" : "Open"} the ${item.label} menu`} className="grid h-10 w-7 place-items-center rounded-full pr-1 text-muted hover:text-ink">
                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-300", isOpen && "rotate-180")} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </div>
              <div
                id={`mega-${item.id}`}
                inert={!isOpen}
                onPointerEnter={() => window.clearTimeout(timer.current)}
                className={cn("absolute inset-x-0 top-full mt-2 max-h-[calc(100svh-var(--header-h)-1rem)] overflow-y-auto rounded-[2rem] bg-white shadow-lift ring-1 ring-ink/10 transition-[opacity,transform,visibility] duration-300 ease-out-expo", isOpen ? "visible opacity-100" : "invisible -translate-y-2 opacity-0")}
                data-lenis-prevent
              >
                {mounted.has(item.id) && panel(item.id)}
              </div>
            </li>
          );
        })}
        {PLAIN_NAV.map((item) => (
          <li key={item.id}>
            <Link href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined} className="inline-flex h-10 items-center whitespace-nowrap rounded-full px-3.5 font-display text-[0.92rem] font-bold hover:bg-ink/[0.06]">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
