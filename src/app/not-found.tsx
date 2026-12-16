import type { Metadata } from "next";
import Link from "next/link";
import { StoreChrome } from "@/components/shell/StoreChrome";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StoreChrome>
    <div className="page section">
      <EmptyState page title="We could not find that page" text="The link may be old, or the product may no longer be on the shelf.">
        <Link href="/shop" className="btn btn-primary">
          Shop all products
        </Link>
        <Link href="/" className="btn btn-secondary">
          Go to the home page
        </Link>
      </EmptyState>
    </div>
    </StoreChrome>
  );
}
