"use client";

/** A native <dialog> driven by state: focus is trapped, Escape closes it and a click on the shade closes it. */
import { useEffect, useRef, type ReactNode } from "react";

export function Dialog({ open, onClose, kind, label, children }: { open: boolean; onClose: () => void; kind: "drawer" | "sheet" | "modal" | "full"; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={kind}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      data-lenis-prevent
    >
      {open && children}
    </dialog>
  );
}
