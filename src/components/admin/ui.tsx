"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { cn } from "@/lib/cn";

/* Small building blocks shared by every admin screen. Plain, quiet and in the shop's own colours. */

export function AdminPage({ title, intro, actions, children }: { title: string; intro?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <header className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(1.6rem,2.4vw,2.1rem)] font-extrabold leading-tight tracking-tight">{title}</h1>
          {intro && <p className="mt-1.5 max-w-[62ch] text-[0.95rem] text-muted">{intro}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

export function Card({ title, actions, children, className, flush }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-line bg-white", className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-4 px-5 pb-1 pt-4">
          {title && <h2 className="font-display text-[1.05rem] font-bold">{title}</h2>}
          {actions}
        </div>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function StatTile({ label, value, hint, tone }: { label: string; value: string | number; hint?: string; tone?: "warn" }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className={cn("tnum mt-1.5 whitespace-nowrap font-display text-[clamp(1.35rem,1.8vw,1.75rem)] font-extrabold leading-none tracking-tight", tone === "warn" && "text-chilli-deep")}>{value}</p>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

const PILL = {
  neutral: "bg-ink/8 text-ink",
  good: "bg-[#dfe9d2] text-[#27411a]",
  warn: "bg-[#f6e3b4] text-[#5b4208]",
  bad: "bg-[#f4d6d1] text-chilli-deep",
  info: "bg-[#dbe6ec] text-[#1f3d4d]",
};
export function Pill({ tone = "neutral", children }: { tone?: keyof typeof PILL; children: ReactNode }) {
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded px-2 py-0.5 text-xs font-bold", PILL[tone])}>{children}</span>;
}

export const tableWrap = "relative -mx-1 overflow-x-auto px-1";
export const th = "whitespace-nowrap px-3 py-2.5 text-left text-xs font-bold text-muted";
export const td = "px-3 py-3 align-middle text-[0.92rem]";
export const rowCls = "border-t border-line transition-colors hover:bg-mist/60";
export const smallInput = "h-10 rounded-md border border-line bg-white px-3 text-sm text-ink outline-none placeholder:text-ink/40 focus:border-ink focus:ring-2 focus:ring-chilli/30";

export function SmallButton({ tone = "default", className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "default" | "dark" | "danger" | "red" }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45",
        tone === "dark" ? "bg-ink text-paper hover:bg-night" : tone === "red" ? "bg-chilli text-white hover:bg-chilli-deep" : tone === "danger" ? "border border-chilli-deep/40 text-chilli-deep hover:bg-chilli-deep hover:text-white" : "border border-line hover:border-ink",
        className,
      )}
    />
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (n: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4 border-t border-line px-4 py-3">
      <p className="text-sm text-muted">
        Page {page} of {pages}
      </p>
      <div className="flex gap-2">
        <SmallButton onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </SmallButton>
        <SmallButton onClick={() => onPage(page + 1)} disabled={page >= pages} aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </SmallButton>
      </div>
    </nav>
  );
}

/** A centred dialog with a focus trap, Escape to close and a locked page behind it. */
export function Dialog({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => ref.current?.querySelector<HTMLElement>("input, select, textarea, button")?.focus({ preventScroll: true }), 60);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "Tab" && ref.current) {
        const items = [...ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((n) => n.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
      opener?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto p-4 sm:p-8" role="presentation">
      <div className="fixed inset-0 bg-ink/55" onClick={onClose} aria-hidden="true" />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className={cn("relative my-auto w-full rounded-lg bg-paper p-5 shadow-lift sm:p-7", wide ? "max-w-3xl" : "max-w-lg")}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-display text-xl font-extrabold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-line hover:bg-ink hover:text-paper">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Shows a placeholder while an admin screen loads, and a clear message with a retry button when it cannot. */
export function LoadGate<T>({ state, reload, children }: { state: { status: "loading" } | { status: "error"; error: string } | { status: "ready"; data: T }; reload: () => void; children: (data: T) => ReactNode }) {
  if (state.status === "loading") return <div className="h-[22rem] animate-pulse rounded-lg bg-ink/6" role="status" aria-label="Loading" />;
  if (state.status === "error") {
    return (
      <div role="alert" className="rounded-lg border border-chilli/30 bg-[#f9e3df] p-5 text-chilli-deep">
        <p className="font-bold">We could not load this.</p>
        <p className="mt-1 text-sm">{state.error}</p>
        <SmallButton onClick={reload} className="mt-4">
          Try again
        </SmallButton>
      </div>
    );
  }
  return <>{children(state.data)}</>;
}

/** A labelled form row. The label, the hint and the error are tied to the field for screen readers. */
export function FieldRow({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  const id = useId();
  const described = error ? `${id}-e` : hint ? `${id}-h` : undefined;
  const field = isValidElement(children) ? cloneElement(children as ReactElement<Record<string, unknown>>, { id, "aria-describedby": described, ...(error ? { "aria-invalid": true } : {}) }) : children;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">
        {label}
      </label>
      {field}
      {hint && !error && (
        <p id={`${id}-h`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-e`} className="mt-1 text-xs font-semibold text-chilli-deep" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputCls = "field w-full";

/** A short message that disappears after a few seconds. */
export function useNotice() {
  const [notice, setNotice] = useState<{ text: string; bad?: boolean } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = (text: string, bad = false) => {
    window.clearTimeout(timer.current);
    setNotice({ text, bad });
    timer.current = window.setTimeout(() => setNotice(null), bad ? 8000 : 3500);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const node = notice ? (
    <p role={notice.bad ? "alert" : "status"} className={cn("fixed bottom-5 left-1/2 z-[95] max-w-[90vw] -translate-x-1/2 rounded-md px-4 py-2.5 text-sm font-semibold shadow-lift", notice.bad ? "bg-chilli-deep text-white" : "bg-ink text-paper")}>
      {notice.text}
    </p>
  ) : null;
  return { show, node };
}

/** Ask before doing something that cannot be undone. */
export function ConfirmDialog({ open, title, text, confirmLabel, onConfirm, onClose, busy }: { open: boolean; title: string; text: ReactNode; confirmLabel: string; onConfirm: () => void; onClose: () => void; busy?: boolean }) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="text-[0.95rem] leading-relaxed text-muted">{text}</div>
      <div className="mt-6 flex flex-wrap gap-3">
        <SmallButton tone="danger" onClick={onConfirm} disabled={busy}>
          {confirmLabel}
        </SmallButton>
        <SmallButton onClick={onClose}>Keep it</SmallButton>
      </div>
    </Dialog>
  );
}

/** Starts a file download (a CSV) from the admin API. */
export function DownloadButton({ href, label = "Download CSV" }: { href: string; label?: string }) {
  return (
    <button type="button" onClick={() => window.location.assign(href)} className="inline-flex h-10 items-center gap-2 rounded-md border border-line px-4 text-sm font-bold hover:border-ink">
      <Download className="h-4 w-4" aria-hidden="true" /> {label}
    </button>
  );
}
