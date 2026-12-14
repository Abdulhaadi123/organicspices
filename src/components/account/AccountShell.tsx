"use client";

/** The account area. Until there is a server, everything here is kept on this device. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LayoutGrid, LogOut, MapPin, Package, UserRound } from "lucide-react";
import { BRAND } from "@/data/brand";
import { useHydrated } from "@/hooks/useHydrated";
import { cn } from "@/lib/cn";
import { useShopperStore } from "@/store/useShopperStore";
import { EmptyState } from "@/components/ui/EmptyState";

const LINKS = [
  { href: "/account", label: "Overview", icon: LayoutGrid },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/details", label: "Your details", icon: UserRound },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
];

export function AccountShell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const router = useRouter();
  const { profile, signOut } = useShopperStore();
  if (!hydrated) return <div className="page min-h-[60vh]" />;

  if (!profile)
    return (
      <div className="page section">
        <EmptyState page icon={<UserRound className="h-6 w-6" />} title="Log in to see your account" text="Your orders, addresses and details are kept in your account.">
          <Link href="/login" className="btn btn-primary">
            Log in
          </Link>
          <Link href="/register" className="btn btn-secondary">
            Create an account
          </Link>
        </EmptyState>
      </div>
    );

  return (
    <div className="page section-sm">
      <h1 className="h-page">Your account</h1>
      {BRAND.preview && <p className="mt-1 text-sm text-muted">Preview: your account is saved on this device only.</p>}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[14rem_1fr] lg:gap-10">
        <nav aria-label="Account" className="no-scrollbar relative -mx-1 flex gap-1 overflow-x-auto px-1 lg:flex-col">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={cn("flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 font-semibold", pathname === href ? "bg-ink text-white" : "hover:bg-mist")}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              signOut();
              router.push("/");
            }}
            className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left font-semibold text-muted hover:bg-mist"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Log out
          </button>
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
