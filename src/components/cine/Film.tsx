"use client";

/**
 * A short rendered film that plays by itself and loops, with no controls. It is muted, as browsers require for
 * autoplay, and it only runs while it is on screen. It is fetched a little before it arrives, and the first
 * picture sits behind it, so it never starts from a blank box. With reduced motion or data saving, a still picture is shown.
 */
import { useEffect, useRef } from "react";
import { FILMS, filmPoster, filmSrc, filmStill, type FilmName } from "@/data/films";
import { cn } from "@/lib/cn";

type Connection = { saveData?: boolean };

export function Film({ name, className, eager }: { name: FilmName; className?: string; eager?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { width, height, alt } = FILMS[name];

  useEffect(() => {
    const el = video.current;
    const holder = box.current;
    if (!el || !holder) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator as Navigator & { connection?: Connection }).connection?.saveData) return;
    el.muted = true; // set on the element too: React only writes the attribute, which some browsers ignore for autoplay

    // start fetching while the section is still a screen or so away
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        el.preload = "auto"; // asking for the file is enough; calling load() would also cancel a play() already started
      },
      { rootMargin: "100% 0px" }
    );
    // play only while it can be seen
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void el.play().catch(() => {});
      else el.pause();
    });
    near.observe(holder);
    seen.observe(holder);
    return () => {
      near.disconnect();
      seen.disconnect();
      el.pause();
    };
  }, [name]);

  return (
    <div ref={box} className={cn("relative", className)} role="img" aria-label={alt} data-film-name={name}>
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={filmStill(name)} />
        <img src={filmPoster(name)} alt="" width={width} height={height} loading={eager ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-contain" />
      </picture>
      <video ref={video} className="film-video" muted loop playsInline preload="none" poster={filmPoster(name)} disablePictureInPicture disableRemotePlayback aria-hidden="true" tabIndex={-1}>
        <source src={filmSrc(name)} type="video/mp4" />
      </video>
    </div>
  );
}
