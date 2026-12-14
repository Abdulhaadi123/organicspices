import Link from "next/link";

export function SectionHeading({ title, intro, href, linkLabel, id }: { title: string; intro?: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <h2 id={id} className="h-section">
          {title}
        </h2>
        {intro && <p className="lead mt-2">{intro}</p>}
      </div>
      {href && (
        <Link href={href} className="link shrink-0">
          {linkLabel ?? "View all"}
        </Link>
      )}
    </div>
  );
}
