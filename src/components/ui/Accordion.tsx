import { Plus } from "lucide-react";
import type { ReactNode } from "react";

export function Accordion({ items }: { items: { title: string; body: ReactNode; open?: boolean }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.title} className="group" open={item.open}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
            {item.title}
            <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
          </summary>
          <div className="pb-5 text-muted">{item.body}</div>
        </details>
      ))}
    </div>
  );
}
