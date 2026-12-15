"use client";

import { useState } from "react";
import { BRAND } from "@/data/brand";
import { api } from "@/lib/api";

export function Newsletter() {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (done)
    return (
      <p role="status" className="font-semibold text-haldi">
        {BRAND.live || !BRAND.preview ? "Thank you. You are on the list." : "Thank you. Email sign up is not connected in this preview, so nothing was sent."}
      </p>
    );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!BRAND.live) return setDone(true);
        const data = new FormData(e.currentTarget);
        setBusy(true);
        setError("");
        const res = await api("POST", "/api/newsletter", { email: String(data.get("email") ?? ""), website: String(data.get("website") ?? "") });
        setBusy(false);
        if (!res.ok) return setError(res.error);
        setDone(true);
      }}
      className="relative"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder="Email address" className="field flex-1" aria-describedby={error ? "newsletter-error" : undefined} />
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Sending" : "Subscribe"}
        </button>
      </div>
      <div aria-hidden="true" className="sr-only">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      {error && (
        <p id="newsletter-error" role="alert" className="mt-2 text-sm font-semibold text-haldi">
          {error}
        </p>
      )}
    </form>
  );
}
