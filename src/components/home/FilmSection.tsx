/** A band of the home page with a short film of a scene beside the words. The film plays by itself and loops. */
import type { ReactNode } from "react";
import type { FilmName } from "@/data/films";
import { Film } from "@/components/cine/Film";
import { cn } from "@/lib/cn";

export function FilmSection({ name, flip, labelledBy, children }: { name: FilmName; flip?: boolean; labelledBy: string; children: ReactNode }) {
  return (
    <section className={cn("film", flip && "film-flip")} aria-labelledby={labelledBy}>
      <div className="page film-inner">
        <div className="film-text">{children}</div>
        <Film name={name} className="film-picture" />
      </div>
    </section>
  );
}
