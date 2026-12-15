"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { BRAND } from "@/data/brand";
import type { Totals } from "@/lib/commerce/pricing";
import { formatPKR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { QtyStepper } from "@/components/ui/QtyStepper";

export function CartLines({ totals, onNavigate, compact }: { totals: Totals; onNavigate?: () => void; compact?: boolean }) {
  const { setQuantity, remove, restore } = useCartStore();
  const toast = useUIStore((s) => s.toast);

  return (
    <ul className="divide-y divide-line">
      {totals.items.map((i) => (
        <li key={i.key} className="flex gap-3 py-4 sm:gap-4">
          <Link href={`/product/${i.slug}`} onClick={onNavigate} className={cn("relative aspect-[4/5] shrink-0 overflow-hidden rounded-lg bg-tile", compact ? "w-16" : "w-20 sm:w-24")}>
            <Image src={i.product.images[0].src} alt="" fill sizes="96px" className="object-cover" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/product/${i.slug}`} onClick={onNavigate} className="font-bold leading-snug hover:underline">
                  {i.product.name}
                </Link>
                <p className="text-sm text-muted">
                  {i.variant.label}, {formatPKR(i.variant.price)} each
                </p>
              </div>
              <p className="tnum shrink-0 font-bold">{formatPKR(i.total)}</p>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <QtyStepper
                small
                value={i.quantity}
                onChange={(n) => {
                  const limit = i.variant.stock;
                  if (limit !== undefined && n > limit) {
                    setQuantity(i.key, Math.max(1, limit));
                    toast(`Only ${limit} of ${i.product.name}, ${i.variant.label} in stock`);
                  } else setQuantity(i.key, n);
                }}
                name={i.product.name}
              />
              <button
                type="button"
                onClick={() => {
                  const line = { slug: i.slug, size: i.size, quantity: i.quantity };
                  remove(i.key);
                  toast(`${i.product.name} removed`, { label: "Undo", run: () => restore(line) });
                }}
                className="inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-muted hover:text-chilli"
                aria-label={`Remove ${i.product.name}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function FreeDeliveryMeter({ totals }: { totals: Totals }) {
  const share = Math.min(100, (totals.subtotal / BRAND.delivery.freeFrom) * 100);
  return (
    <div className="rounded-lg bg-mist p-3 text-sm">
      <p className="font-semibold">{totals.toFreeDelivery ? <>Add {formatPKR(totals.toFreeDelivery)} more for free standard delivery</> : <>Your order qualifies for free standard delivery</>}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={Math.round(share)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress towards free delivery">
        <div className="h-full rounded-full bg-ink transition-[width] duration-500" style={{ width: `${share}%` }} />
      </div>
    </div>
  );
}

type TotalsLike = Pick<Totals, "subtotal" | "savings" | "delivery" | "total"> & { discount?: number };

export function TotalRows({ totals, couponCode }: { totals: TotalsLike; couponCode?: string }) {
  return (
    <dl className="space-y-2 text-[0.95rem]">
      <div className="flex justify-between">
        <dt className="text-muted">Subtotal</dt>
        <dd className="tnum font-semibold">{formatPKR(totals.subtotal)}</dd>
      </div>
      {totals.savings > 0 && (
        <div className="flex justify-between text-chilli">
          <dt>You save</dt>
          <dd className="tnum font-semibold">{formatPKR(totals.savings)}</dd>
        </div>
      )}
      {!!totals.discount && totals.discount > 0 && (
        <div className="flex justify-between text-chilli">
          <dt>Coupon{couponCode ? ` ${couponCode}` : ""}</dt>
          <dd className="tnum font-semibold">− {formatPKR(totals.discount)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-muted">Delivery</dt>
        <dd className="tnum font-semibold">{totals.delivery ? formatPKR(totals.delivery) : "Free"}</dd>
      </div>
      <div className="flex justify-between border-t border-line pt-3 text-lg">
        <dt className="font-bold">Total</dt>
        <dd className="tnum font-bold">{formatPKR(totals.total)}</dd>
      </div>
    </dl>
  );
}
