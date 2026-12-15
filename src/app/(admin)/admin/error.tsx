"use client";

/** If one admin screen breaks, the sidebar stays and this explains it, with a way to try again. */
export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-chilli/30 bg-[#f9e3df] p-6 text-chilli-deep">
      <h1 className="font-display text-xl font-extrabold">This screen did not load</h1>
      <p className="mt-1 text-sm">Something went wrong on our side. Your data is safe. Try again, and if it keeps happening, check the shop&rsquo;s database settings.</p>
      <button type="button" onClick={reset} className="btn btn-secondary mt-4">
        Try again
      </button>
    </div>
  );
}
