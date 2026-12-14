import { cn } from "@/lib/cn";
import { formatPKR } from "@/lib/format";

export function Price({ amount, compareAt, from, className }: { amount: number; compareAt?: number; from?: boolean; className?: string }) {
  const was = compareAt !== undefined && compareAt > amount ? compareAt : undefined;
  return (
    <span className={cn("tnum inline-flex flex-wrap items-baseline gap-x-2", className)}>
      {from && <span className="text-[0.82em] font-medium text-muted">From</span>}
      <span className={cn("font-bold", was !== undefined && "text-chilli")}>{formatPKR(amount)}</span>
      {was !== undefined && (
        <s className="text-[0.85em] text-muted">
          <span className="sr-only">Previously </span>
          {formatPKR(was)}
        </s>
      )}
    </span>
  );
}
