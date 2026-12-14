import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {[{ label: "Home", href: "/" }, ...trail].map((c, i, all) => (
          <li key={c.label} className="flex items-center gap-1.5">
            {c.href && i < all.length - 1 ? (
              <Link href={c.href} className="-my-2 py-2 hover:text-ink hover:underline">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {c.label}
              </span>
            )}
            {i < all.length - 1 && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}
