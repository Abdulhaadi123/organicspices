import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { BRAND } from "@/data/brand";

const HELP = [
  { href: "/shipping", label: "Delivery" },
  { href: "/returns", label: "Returns" },
  { href: "/faq", label: "Questions" },
  { href: "/contact", label: "Contact us" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

/** Help and policy pages: a readable column with the other help pages beside it. */
export function Article({ title, intro, current, policy, children }: { title: string; intro: string; current: string; policy?: boolean; children: React.ReactNode }) {
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: title }]} />
      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,44rem)_14rem] lg:justify-between">
        <article>
          <h1 className="h-page">{title}</h1>
          <p className="lead mt-3">{intro}</p>
          {policy && BRAND.preview && <p className="mt-5 rounded-lg bg-mist p-3 text-sm">Sample wording for the preview. The business needs to confirm it before launch.</p>}
          <div className="prose-page mt-6">{children}</div>
        </article>
        <nav aria-label="Help pages" className="order-last lg:pt-2">
          <p className="mb-2 font-display font-bold">Help</p>
          <ul className="border-t border-line">
            {HELP.map((h) => (
              <li key={h.href} className="border-b border-line">
                <Link href={h.href} aria-current={h.href === current ? "page" : undefined} className={h.href === current ? "block py-2.5 font-bold text-ink" : "block py-2.5 hover:underline"}>
                  {h.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
