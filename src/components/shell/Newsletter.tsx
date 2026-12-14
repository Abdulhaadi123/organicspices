"use client";

import { useState } from "react";
import { BRAND } from "@/data/brand";

export function Newsletter() {
  const [done, setDone] = useState(false);
  if (done)
    return (
      <p role="status" className="font-semibold text-haldi">
        Thank you. {BRAND.preview ? "Email sign up is not connected in this preview, so nothing was sent." : "Please check your inbox to confirm."}
      </p>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <label className="sr-only" htmlFor="newsletter-email">
        Email address
      </label>
      <input id="newsletter-email" type="email" required autoComplete="email" placeholder="Email address" className="field flex-1" />
      <button type="submit" className="btn btn-primary">
        Subscribe
      </button>
    </form>
  );
}
