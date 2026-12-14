"use client";

/** A slim strip above the floating header. It leaves with the header on the way down and can be closed. */
import { useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { BRAND } from "@/data/brand";
import { formatPKR } from "@/lib/format";
import { cn } from "@/lib/cn";

const KEY = "organicspices-bar-closed";
const read = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

export function useAnnouncement() {
  const stored = useSyncExternalStore(
    () => () => {},
    read,
    () => false
  );
  const [closed, setClosed] = useState(false);
  return {
    visible: !closed && !stored,
    dismiss: () => {
      setClosed(true);
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        /* private mode: it stays closed until the next page load */
      }
    },
  };
}

export function AnnouncementBar({ away, onClose }: { away: boolean; onClose: () => void }) {
  return (
    <>
      <style>{`:root{--bar-h:2.25rem}`}</style>
      <div role="region" aria-label="Announcement" className={cn("no-print fixed inset-x-0 top-0 z-[66] flex h-9 items-center justify-center bg-ink px-11 text-center font-display text-[0.8rem] font-bold text-white transition-transform duration-500 ease-out-expo", away && "-translate-y-full")}>
        <p className="truncate">
          {BRAND.preview ? (
            <>
              Preview store<span className="max-sm:hidden">: prices are examples and orders are not sent</span>
              <span className="sm:hidden">: orders are not sent</span>
            </>
          ) : (
            <>Free standard delivery on orders of {formatPKR(BRAND.delivery.freeFrom)} or more</>
          )}
        </p>
        <button type="button" onClick={onClose} aria-label="Close the announcement" className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full hover:bg-white/15">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
