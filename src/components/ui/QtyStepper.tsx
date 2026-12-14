"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "@/lib/commerce/pricing";
import { cn } from "@/lib/cn";

export function QtyStepper({ value, onChange, name, small }: { value: number; onChange: (n: number) => void; name: string; small?: boolean }) {
  const size = small ? "h-9 w-9" : "h-12 w-11";
  return (
    <div className="inline-flex items-center rounded-lg border-[1.5px] border-[#cfc8bd]">
      <button type="button" className={cn("grid place-items-center disabled:opacity-35", size)} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={`Decrease quantity of ${name}`}>
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="tnum w-7 text-center font-semibold" aria-live="polite">
        <span className="sr-only">Quantity </span>
        {value}
      </span>
      <button type="button" className={cn("grid place-items-center disabled:opacity-35", size)} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label={`Increase quantity of ${name}`}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
