import type { ReactNode } from "react";

export function EmptyState({ icon, title, text, children }: { icon?: ReactNode; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-14 text-center">
      {icon && <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-mist text-ink">{icon}</div>}
      <h2 className="h-sub">{title}</h2>
      <p className="mt-2 text-muted">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
