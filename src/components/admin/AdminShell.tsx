"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Boxes, ExternalLink, FileText, Inbox, Layers, LayoutDashboard, LogOut, Mail, MessageSquareText, Package, Search, Settings, ShoppingCart, Tags, TicketPercent, Users } from "lucide-react";
import { Mark } from "@/components/brand/Logo";
import { adminApi } from "@/lib/admin/api";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Stock", icon: Boxes },
  { href: "/admin/categories", label: "Shelves", icon: Tags },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareText },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { href: "/admin/searches", label: "Searches", icon: Search },
  { href: "/admin/content", label: "Pages and text", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

/** The admin's frame: a sidebar on a wide screen, a row of tabs on a phone. */
export function AdminShell({ children, email, database }: { children: ReactNode; email: string; database: "firestore" | "local" }) {
  const pathname = usePathname();
  const router = useRouter();
  const sideNav = useRef<HTMLElement>(null);

  // on a short window the menu scrolls inside the sidebar: keep the page you are on in view
  useEffect(() => {
    const nav = sideNav.current;
    const here = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !here) return;
    const top = here.offsetTop;
    const bottom = top + here.offsetHeight;
    if (top < nav.scrollTop) nav.scrollTop = Math.max(0, top - 8);
    else if (bottom > nav.scrollTop + nav.clientHeight) nav.scrollTop = bottom - nav.clientHeight + 8;
  }, [pathname]);

  async function signOut() {
    await adminApi.signOut();
    router.refresh();
  }

  const link = (href: string, label: string, Icon: (typeof NAV)[number]["icon"], mobile = false) => {
    const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-10 shrink-0 items-center gap-3 rounded-md text-sm font-bold transition-colors",
          mobile ? "px-3.5" : "px-3.5",
          active ? (mobile ? "bg-ink text-paper" : "bg-cream text-ink") : mobile ? "border border-line bg-white hover:border-ink" : "text-cream/80 hover:bg-white/10 hover:text-cream",
        )}
      >
        <Icon className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" /> {label}
      </Link>
    );
  };

  return (
    <div data-admin-shell className="min-h-screen bg-mist text-ink lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-ink focus:px-4 focus:py-2.5 focus:text-paper">
        Skip to content
      </a>
      <aside className="hidden bg-night text-cream lg:block">
        <div className="fixed inset-y-0 left-0 flex w-[15.5rem] flex-col bg-night px-3.5 pb-4 pt-5">
          <Link href="/admin" className="mb-5 flex shrink-0 items-center gap-2.5 px-2.5" aria-label="Admin home">
            <Mark className="h-9 w-9" />
            <span>
              <span className="block font-display text-[1.15rem] font-extrabold leading-none">Organic Spices</span>
              <span className="mt-1 block text-[0.72rem] font-bold text-haldi">Admin</span>
            </span>
          </Link>
          <nav ref={sideNav} aria-label="Admin" className="relative -mx-1 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain px-1 [scrollbar-color:rgb(255_255_255/0.28)_transparent] [scrollbar-width:thin]">
            {NAV.map((n) => link(n.href, n.label, n.icon))}
          </nav>
          <div className="shrink-0 space-y-1 border-t border-white/15 pt-3">
            <Link href="/" className="flex h-10 items-center gap-3 rounded-md px-3.5 text-sm font-bold text-cream/80 hover:bg-white/10 hover:text-cream">
              <ExternalLink className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" /> View the shop
            </Link>
            <p className="truncate px-3.5 text-xs text-cream/60">Signed in as {email}</p>
            <button type="button" onClick={signOut} className="flex h-10 w-full items-center gap-3 rounded-md px-3.5 text-sm font-bold text-cream/80 hover:bg-white/10 hover:text-cream">
              <LogOut className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header>
          {database === "local" && (
            <div className="border-b border-line bg-haldi/30 px-4 py-2 text-center text-[0.82rem] font-semibold sm:px-8" role="note">
              Test database on this computer. Nothing here is saved online.
            </div>
          )}
          <div className="border-b border-line bg-paper px-4 py-3 lg:hidden">
            <div className="mb-3 flex items-center justify-between gap-3">
              <Link href="/admin" className="flex items-center gap-2" aria-label="Admin home">
                <Mark className="h-7 w-7" />
                <span className="font-display font-extrabold">Admin</span>
              </Link>
              <div className="flex gap-2">
                <Link href="/" className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-sm font-bold">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" /> Shop
                </Link>
                <button type="button" onClick={signOut} aria-label="Sign out" className="grid h-9 w-9 place-items-center rounded-md border border-line">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
            <nav aria-label="Admin" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {NAV.map((n) => link(n.href, n.label, n.icon, true))}
            </nav>
          </div>
        </header>
        <main id="admin-main" className="px-4 py-7 sm:px-8 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
