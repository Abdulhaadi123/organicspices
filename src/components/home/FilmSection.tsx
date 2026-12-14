/** A band of the home page where a rendered scene plays as you scroll. On a large screen the band holds still while it does. */
import type { ReactNode } from "react";
import type { SequenceName } from "@/data/sequences";
import { Frames } from "@/components/cine/Frames";
import { cn } from "@/lib/cn";

export function FilmSection({ name, flip, still, labelledBy, children }: { name: SequenceName; flip?: boolean; still?: number; labelledBy: string; children: ReactNode }) {
  return (
    <section data-film className={cn("film", flip && "film-flip")} aria-labelledby={labelledBy}>
      <div className="film-stick">
        <Frames name={name} still={still} className="film-picture fade-edges" />
        <div className="film-copy">
          <div className="film-text">{children}</div>
        </div>
      </div>
    </section>
  );
}
