/** The shop's mark is a star anise seen from above: eight pods, a seed in each. */
import { cn } from "@/lib/cn";

const PODS = [0, 45, 90, 135, 180, 225, 270, 315];

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true" focusable="false">
      {PODS.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 -5C-8 -13 -13 -28 -5 -38C-2 -42 -1 -45 0 -49C1 -45 2 -42 5 -38C13 -28 8 -13 0 -5Z" fill="#a8301c" />
          <ellipse cx="0" cy="-25" rx="3.6" ry="7.2" fill="#f2b544" />
        </g>
      ))}
      <circle r="8.5" fill="#6e1c10" />
    </svg>
  );
}

export function Logo({ className, tone = "ink" }: { className?: string; tone?: "ink" | "cream" }) {
  return (
    <span className={cn("inline-flex items-center gap-2 max-[359px]:gap-1.5", className)}>
      <Mark className="h-8 w-8 shrink-0 max-[359px]:h-7 max-[359px]:w-7 sm:h-10 sm:w-10" />
      <span className={cn("whitespace-nowrap font-display text-[1.08rem] font-extrabold leading-none tracking-[-0.035em] max-[359px]:text-[0.92rem] sm:text-[1.36rem]", tone === "cream" ? "text-cream" : "text-ink")}>Organic Spices</span>
    </span>
  );
}
