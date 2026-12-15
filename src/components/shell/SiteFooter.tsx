import Link from "next/link";
import { BRAND } from "@/data/brand";
import { CONTENT } from "@/data/content";
import { footerNav } from "@/data/nav";
import { Logo } from "@/components/brand/Logo";
import { Newsletter } from "./Newsletter";

export function SiteFooter() {
  return (
    <footer className="no-print bg-night text-cream">
      <div className="page grid gap-10 pb-10 pt-14 lg:grid-cols-[1fr_minmax(0,26rem)] lg:items-start">
        <div>
          <Link href="/" aria-label={`${BRAND.name} home`} className="inline-block">
            <Logo tone="cream" />
          </Link>
          <p className="mt-4 max-w-[40ch] text-cream/70">{CONTENT.footer.about || BRAND.description}</p>
        </div>
        <div>
          <h2 className="h-sub">Recipes and new arrivals by email</h2>
          <p className="mb-4 mt-1 text-sm text-cream/70">About two emails a month. Unsubscribe at any time.</p>
          <Newsletter />
        </div>
      </div>
      <div className="page grid grid-cols-2 gap-8 border-t border-white/12 py-10 sm:grid-cols-4">
        {footerNav().map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="font-display font-bold">{col.title}</p>
            <ul className="mt-3 space-y-2.5 text-[0.95rem] text-cream/72">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-cream hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="page flex flex-wrap items-center justify-between gap-2 border-t border-white/12 py-5 text-sm text-cream/60">
        <p>
          © {new Date().getFullYear()} {BRAND.name}
        </p>
        <p>{CONTENT.footer.note}</p>
      </div>
    </footer>
  );
}
