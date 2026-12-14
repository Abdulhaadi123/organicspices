"use client";

/**
 * The floating pill from the Baddie store: wordmark, the way into the shop, search, account, wishlist, the bag and the
 * full menu. It slides away while you read down and returns on any scroll up.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";
import { priceCart } from "@/lib/commerce/pricing";
import { formatPKR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useCartStore } from "@/store/useCartStore";
import { useShopperStore } from "@/store/useShopperStore";
import { useUIStore } from "@/store/useUIStore";
import { Logo } from "@/components/brand/Logo";
import { AnnouncementBar, useAnnouncement } from "./AnnouncementBar";
import { HeaderNav } from "./MegaMenu";
import { SearchBox } from "./SearchBox";

export function SiteHeader() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const announcement = useAnnouncement();
  const lines = useCartStore((s) => s.lines);
  const pulse = useCartStore((s) => s.pulse);
  const openBag = useCartStore((s) => s.setDrawerOpen);
  const wishCount = useShopperStore((s) => s.wishlist.length);
  const profile = useShopperStore((s) => s.profile);
  const { searchOpen, setSearchOpen, menuOpen, setMenuOpen } = useUIStore();
  const [hidden, setHidden] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const bagRef = useRef<HTMLButtonElement>(null);
  const totals = priceCart(hydrated ? lines : []);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - last;
      if (y < 160) setHidden(false);
      else if (dy > 6) setHidden(true);
      else if (dy < -6) setHidden(false);
      if (Math.abs(dy) > 6) last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const away = hidden && !searchOpen && !menuOpen;
  useEffect(() => {
    document.documentElement.dataset.header = away ? "away" : "here";
  }, [away]);

  useEffect(() => {
    if (pulse) bagRef.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }], { duration: 520, easing: "cubic-bezier(0.16,1,0.3,1)" });
  }, [pulse]);

  useEffect(() => setSearchOpen(false), [pathname, setSearchOpen]);

  // "/" or Ctrl/Cmd+K opens search; Escape and a click elsewhere close it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || el.isContentEditable);
      if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") setSearchOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [setSearchOpen]);

  const count = totals.count;
  const signedIn = hydrated && !!profile;

  return (
    <>
      {announcement.visible && <AnnouncementBar away={away} onClose={announcement.dismiss} />}
      <header ref={headerRef} style={{ top: "var(--bar-h)" }} className={cn("no-print fixed inset-x-0 z-[65] px-3 pt-3 transition-transform duration-500 ease-out-expo sm:px-5 sm:pt-4", away && "-translate-y-[160%]")}>
        <div className={cn("relative mx-auto flex max-w-[calc(var(--content-max)+var(--gutter)*2)] items-center justify-between gap-2 rounded-full py-2 pl-3 pr-2 bg-white/95 shadow-paper ring-1 ring-ink/10 backdrop-blur-xl sm:gap-3 sm:pl-5")}>
          <Link href="/" aria-label="Organic Spices, home" className="shrink-0 rounded-full py-0.5">
            <Logo />
          </Link>

          <HeaderNav />

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button type="button" onClick={() => setSearchOpen(!searchOpen)} aria-label={searchOpen ? "Close search" : "Search"} aria-expanded={searchOpen} className="icon-btn max-[359px]:hidden">
              {searchOpen ? <X className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" /> : <Search className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
            </button>
            <Link href={signedIn ? "/account" : "/login"} className="icon-btn max-sm:hidden" aria-label={signedIn ? "Your account" : "Log in or create an account"}>
              {signedIn ? <span className="grid h-8 w-8 place-items-center rounded-full bg-ink font-display text-sm font-extrabold text-white">{profile.name.trim()[0]?.toUpperCase()}</span> : <User className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
            </Link>
            <Link href="/wishlist" className="icon-btn max-sm:hidden" aria-label={`Wishlist${hydrated && wishCount ? `, ${wishCount} saved` : ""}`}>
              <Heart className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
              {hydrated && wishCount > 0 && <span className="count">{wishCount}</span>}
            </Link>
            <button ref={bagRef} type="button" onClick={() => openBag(true)} aria-label={count ? `Open bag, ${count} ${count === 1 ? "item" : "items"}` : "Open bag"} className="ml-1 flex h-11 items-center gap-2 rounded-full bg-chilli pl-3.5 pr-2.5 font-display text-sm font-bold text-white shadow-[0_10px_20px_-12px_rgb(195_39_27/0.8)] transition-transform duration-300 hover:scale-105">
              <ShoppingBag className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.8} aria-hidden="true" />
              <span className="tnum hidden whitespace-nowrap sm:inline">{count ? formatPKR(totals.subtotal) : "Bag"}</span>
              <span className={cn("tnum grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs", count > 0 ? "bg-white text-chilli-deep" : "bg-white/25")}>{count}</span>
            </button>
            <button id="menu-button" type="button" onClick={() => setMenuOpen(true)} aria-haspopup="dialog" aria-expanded={menuOpen} aria-label="Open menu" className="ml-1 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-3.5 font-display text-sm font-bold text-white transition-transform hover:scale-[1.03] sm:px-4">
              <span className="hidden sm:inline">Menu</span>
              <Menu className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="mx-auto mt-2 max-w-2xl rounded-[2rem] bg-white p-3 shadow-lift ring-1 ring-ink/10">
            <SearchBox autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        )}
      </header>
      {/* the home page opens with a full-height scene behind the header; every other page starts below it */}
      {pathname !== "/" && <div aria-hidden="true" className="no-print" style={{ height: "var(--header-h)" }} />}
    </>
  );
}
