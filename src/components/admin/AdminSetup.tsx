import Link from "next/link";
import { Check, Circle } from "lucide-react";
import type { BackendMode } from "@/server/firebase/config";

/**
 * What the owner sees at /admin until the shop's database and sign-in are set up. The shop itself keeps working without
 * them, with its built-in products. Nothing here shows a key or a value, only whether each setting is there.
 */
export function AdminSetup({ database, hasLogin, photos }: { database: BackendMode; hasLogin: boolean; photos: boolean }) {
  const rows = [
    { done: database !== "off", name: "Database", how: "Add FIREBASE_SERVICE_ACCOUNT in Vercel (the key file from Firebase). This stores your products, orders and text." },
    { done: hasLogin, name: "Admin sign in", how: "Add ADMIN_EMAIL and ADMIN_PASSWORD in Vercel. The password needs at least 10 characters." },
    { done: photos, name: "Photo uploads (optional)", how: "Add CLOUDINARY_URL in Vercel to upload product pictures from the admin. Without it you can still use the pictures already on the site." },
  ];
  return (
    <div className="grid min-h-screen place-items-center bg-stone px-4 py-10">
      <div className="w-full max-w-xl rounded-lg border border-line bg-paper p-6 shadow-paper sm:p-8">
        <h1 className="font-display text-2xl font-extrabold">Set up the admin</h1>
        <p className="mt-2 text-muted">The shop works as it is, with its built-in products. To change products, prices, orders and text from here, add these settings in Vercel (Project, Settings, Environment Variables), then redeploy once.</p>
        <ul className="mt-6 space-y-4">
          {rows.map((r) => (
            <li key={r.name} className="flex gap-3">
              {r.done ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#27411a]" aria-label="Done" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted" aria-label="Not done" />}
              <div>
                <p className="font-bold">
                  {r.name}
                  {r.done && <span className="ml-2 text-sm font-semibold text-[#27411a]">is set</span>}
                </p>
                {!r.done && <p className="text-sm text-muted">{r.how}</p>}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">The step by step guide is in the project&rsquo;s docs folder (BACKEND_SETUP.md).</p>
        <Link href="/" className="btn btn-secondary mt-6">
          Back to the shop
        </Link>
      </div>
    </div>
  );
}
