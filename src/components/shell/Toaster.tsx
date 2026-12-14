"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";
import { useUIStore, type Toast } from "@/store/useUIStore";

function Item({ toast }: { toast: Toast }) {
  const dismiss = useUIStore((s) => s.dismiss);
  useEffect(() => {
    const t = setTimeout(() => dismiss(toast.id), 4500);
    return () => clearTimeout(t);
  }, [toast.id, dismiss]);

  return (
    <div className="pointer-events-auto flex items-center gap-3 rounded-lg bg-ink py-2.5 pl-4 pr-2 text-sm text-white shadow-lg">
      <span>{toast.message}</span>
      {toast.action?.href && (
        <Link href={toast.action.href} onClick={() => dismiss(toast.id)} className="shrink-0 font-bold text-haldi">
          {toast.action.label}
        </Link>
      )}
      {toast.action?.run && (
        <button
          type="button"
          onClick={() => {
            toast.action?.run?.();
            dismiss(toast.id);
          }}
          className="shrink-0 font-bold text-haldi"
        >
          {toast.action.label}
        </button>
      )}
      <button type="button" onClick={() => dismiss(toast.id)} aria-label="Dismiss" className="grid h-7 w-7 shrink-0 place-items-center rounded-full hover:bg-white/10">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useUIStore((s) => s.toasts);
  return (
    <div role="status" aria-live="polite" className="no-print pointer-events-none fixed inset-x-3 bottom-4 z-50 flex flex-col items-center gap-2">
      {toasts.map((t) => (
        <Item key={t.id} toast={t} />
      ))}
    </div>
  );
}
