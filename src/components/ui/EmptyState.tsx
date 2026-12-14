import type { ReactNode } from "react";

/** `page` makes the title the h1, for an empty state that is the whole page (not found, signed out). */
export function EmptyState({ icon, title, text, children, page }: { icon?: ReactNode; title: string; text: string; children?: ReactNode; page?: boolean }) {
  const Title = page ? "h1" : "h2";
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-14 text-center">
      {icon && <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-mist text-ink">{icon}</div>}
      <Title className="h-sub">{title}</Title>
      <p className="mt-2 text-muted">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
