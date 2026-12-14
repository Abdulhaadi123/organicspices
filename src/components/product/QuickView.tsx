"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { getProduct } from "@/data/products";
import { useUIStore } from "@/store/useUIStore";
import { Dialog } from "@/components/ui/Dialog";
import { BuyBox } from "./BuyBox";
import { ProductImage } from "./ProductImage";

export function QuickView() {
  const slug = useUIStore((s) => s.quickView);
  const setQuickView = useUIStore((s) => s.setQuickView);
  const pathname = usePathname();
  const product = slug ? getProduct(slug) : undefined;
  const close = () => setQuickView(null);

  useEffect(() => setQuickView(null), [pathname, setQuickView]);

  return (
    <Dialog open={!!product} onClose={close} kind="modal" label={product ? `Quick view: ${product.name}` : "Quick view"}>
      {product && (
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-[4/5] max-md:aspect-[4/3] bg-tile">
            <ProductImage picture={product.images[0]} sizes="(min-width: 768px) 28rem, 100vw" />
          </div>
          <div className="p-5 sm:p-7">
            <button type="button" onClick={close} className="icon-btn absolute right-2 top-2 bg-white" aria-label="Close quick view">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <h2 className="h-section pr-10">{product.name}</h2>
            {product.local && <p className="local text-muted">{product.local}</p>}
            <p className="mt-2 text-muted">{product.summary}</p>
            <div className="mt-4">
              <BuyBox key={product.slug} product={product} compact onAdded={close} />
            </div>
            <Link href={`/product/${product.slug}`} className="link mt-4 inline-block" onClick={close}>
              See full details
            </Link>
          </div>
        </div>
      )}
    </Dialog>
  );
}
