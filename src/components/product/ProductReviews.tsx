"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Input, Textarea } from "@/components/ui/Field";
import { Honeypot } from "@/components/ui/Honeypot";
import { BRAND } from "@/data/brand";
import { api } from "@/lib/api";

interface PublicReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  date: string;
}

const stars = (n: number, size = "h-4 w-4") =>
  [1, 2, 3, 4, 5].map((i) => <Star key={i} className={`${size} ${i <= n ? "fill-haldi text-haldi" : "text-ink/25"}`} aria-hidden="true" />);

const dateOf = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** The reviews of one product, and the form to add one. Reviews are checked by the owner before they show. */
export function ProductReviews({ slug, name }: { slug: string; name: string }) {
  const [list, setList] = useState<PublicReview[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!BRAND.live) return; // not connected: there is nothing to ask for
    let alive = true;
    void api<{ reviews: PublicReview[] }>("GET", `/api/reviews?slug=${encodeURIComponent(slug)}`).then((res) => {
      if (!alive) return;
      if (res.ok) setList(res.data.reviews);
      else setFailed(true);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  if (!BRAND.live) return null;
  const average = list && list.length ? list.reduce((sum, r) => sum + r.rating, 0) / list.length : 0;

  return (
    <div className="mt-4 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div>
        {list === null && !failed && <p className="text-muted">Loading reviews</p>}
        {failed && <p className="text-muted">The reviews could not be loaded. Please refresh the page.</p>}
        {list && list.length === 0 && (
          <div className="rounded-xl bg-tile p-6 text-center">
            <p className="font-semibold">There are no reviews yet</p>
            <p className="mt-1 text-muted">Be the first to tell others what you think of {name}.</p>
          </div>
        )}
        {list && list.length > 0 && (
          <>
            <p className="flex items-center gap-2" aria-label={`Average rating ${average.toFixed(1)} out of 5, from ${list.length} ${list.length === 1 ? "review" : "reviews"}`}>
              <span className="flex" aria-hidden="true">{stars(Math.round(average), "h-5 w-5")}</span>
              <span className="font-semibold">{average.toFixed(1)}</span>
              <span className="text-muted">
                from {list.length} {list.length === 1 ? "review" : "reviews"}
              </span>
            </p>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {list.map((r) => (
                <li key={r.id} className="py-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="flex" role="img" aria-label={`${r.rating} out of 5 stars`}>
                      {stars(r.rating)}
                    </span>
                    <span className="font-semibold">{r.title}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-muted">{r.body}</p>
                  <p className="mt-2 text-sm text-muted">
                    {r.author}
                    {r.city ? `, ${r.city}` : ""} · {dateOf(r.date)}
                    {r.verified && <span className="ml-2 rounded bg-tile px-2 py-0.5 font-semibold text-ink">Bought it</span>}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <ReviewForm slug={slug} name={name} />
    </div>
  );
}

function ReviewForm({ slug, name }: { slug: string; name: string }) {
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  if (sent)
    return (
      <div role="status" className="panel h-fit p-6">
        <p className="font-semibold">Thank you for your review</p>
        <p className="mt-1 text-muted">It will show on this page after we have read it.</p>
      </div>
    );

  return (
    <form
      noValidate
      className="panel relative grid h-fit gap-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const text = (k: string) => String(data.get(k) ?? "").trim();
        const next: Record<string, string> = {};
        if (!rating) next.rating = "Please choose a star rating.";
        if (text("name").length < 2) next.name = "Please add your name.";
        if (text("body").length < 10) next.body = "Please write a sentence or two about the product.";
        if (text("email") && !/^\S+@\S+\.\S+$/.test(text("email"))) next.email = "Enter a valid email address, or leave it empty.";
        setErrors(next);
        setFailure("");
        if (Object.keys(next).length) return;
        setBusy(true);
        const res = await api("POST", "/api/reviews", {
          slug,
          rating,
          name: text("name"),
          city: text("city") || undefined,
          title: text("title") || undefined,
          body: text("body"),
          email: text("email") || undefined,
          website: String(data.get("website") ?? ""),
        });
        setBusy(false);
        if (!res.ok) {
          if (res.fields) setErrors(res.fields);
          return setFailure(res.error);
        }
        setSent(true);
      }}
    >
      <h3 className="font-semibold">Review {name}</h3>
      <Honeypot />
      <fieldset aria-describedby={errors.rating ? "rating-error" : undefined}>
        <legend className="label">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded p-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <span className="sr-only">{n === 1 ? "1 star" : `${n} stars`}</span>
              <Star className={`h-7 w-7 ${n <= rating ? "fill-haldi text-haldi" : "text-ink/30"}`} aria-hidden="true" />
            </label>
          ))}
        </div>
        {errors.rating && (
          <p className="error" id="rating-error">
            {errors.rating}
          </p>
        )}
      </fieldset>
      <Input label="Your name" name="name" autoComplete="given-name" error={errors.name} />
      <Input label="City" name="city" optional autoComplete="address-level2" error={errors.city} />
      <Input label="Headline" name="title" optional maxLength={80} error={errors.title} />
      <Textarea label="Your review" name="body" rows={4} maxLength={1500} error={errors.body} />
      <Input label="Email" name="email" type="email" optional autoComplete="email" hint="Not shown. If you bought this from us, it adds a “Bought it” label." error={errors.email} />
      {failure && (
        <p role="alert" className="text-sm font-semibold text-chilli-deep">
          {failure}
        </p>
      )}
      <button type="submit" className="btn btn-primary justify-self-start" disabled={busy}>
        {busy ? "Sending" : "Send review"}
      </button>
    </form>
  );
}
