"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ShoppingBag, X } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";
import { priceCart } from "@/lib/commerce/pricing";
import { formatPKR } from "@/lib/format";
import { useCartStore } from "@/store/useCartStore";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { CartLines, FreeDeliveryMeter } from "./CartLines";

export function CartDrawer() {
  const hydrated = useHydrated();
  const { lines, drawerOpen, setDrawerOpen } = useCartStore();
  const pathname = usePathname();
  const totals = priceCart(hydrated ? lines : []);
  const close = () => setDrawerOpen(false);

  useEffect(() => setDrawerOpen(false), [pathname, setDrawerOpen]);

  return (
    <Dialog open={drawerOpen} onClose={close} kind="drawer" label="Your bag">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="h-sub">
          Your bag <span className="font-sans text-sm font-normal text-muted">{totals.count} {totals.count === 1 ? "item" : "items"}</span>
        </h2>
        <button type="button" onClick={close} className="icon-btn" aria-label="Close bag">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {totals.items.length ? (
        <>
          <div className="flex-1 overflow-y-auto px-4">
            <div className="pt-4">
              <FreeDeliveryMeter totals={totals} />
            </div>
            <CartLines totals={totals} onNavigate={close} compact />
          </div>
          <div className="border-t border-line p-4">
            <div className="mb-3 flex justify-between text-lg font-bold">
              <span>Subtotal</span>
              <span className="tnum">{formatPKR(totals.subtotal)}</span>
            </div>
            <Link href="/checkout" onClick={close} className="btn btn-primary w-full">
              Checkout
            </Link>
            <Link href="/cart" onClick={close} className="btn btn-secondary mt-2 w-full">
              View bag
            </Link>
          </div>
        </>
      ) : (
        <div className="flex-1 px-4">
          <EmptyState icon={<ShoppingBag className="h-6 w-6" />} title="Your bag is empty" text="Products you add will appear here.">
            <Link href="/shop" onClick={close} className="btn btn-primary">
              Shop all products
            </Link>
          </EmptyState>
        </div>
      )}
    </Dialog>
  );
}
