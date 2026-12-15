import "server-only";
import type { FederationSettings } from "./federation";

/**
 * Where the shop's database settings come from, and whether the online backend is switched on.
 *
 * Nothing here is required to run the site: with no settings it stays the plain shop it always was, with its built-in
 * products and settings, and /admin explains what to set up. Set them (see docs/BACKEND_SETUP.md) and every product,
 * order and text change made in /admin is saved in Firebase and shows on the site at once.
 *
 * How the server proves who it is to Google (one of these):
 *   FIREBASE_SERVICE_ACCOUNT   the whole service-account JSON (or the same JSON base64-encoded)
 *     -- or --
 *   FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY
 *     -- or, with no key at all (Vercel only) --
 *   FIREBASE_WIF_SERVICE_ACCOUNT   the service account's email
 *   FIREBASE_WIF_PROJECT_NUMBER    the Google Cloud project number (digits)
 *   FIREBASE_WIF_POOL_ID / FIREBASE_WIF_PROVIDER_ID   optional, both default to "vercel"
 *
 * Who may open /admin:
 *   ADMIN_EMAIL, ADMIN_PASSWORD   the one sign-in for the shop owner (use a long password)
 *
 * For trying the admin on a computer without a Firebase account there is also a file database:
 *   LOCAL_DATABASE=1            keeps everything in .data/shop-db.json (never use it on Vercel: files there do not last)
 */

export type BackendMode = "firestore" | "local" | "off";

/** How the server signs in to Google: with a service-account key, or keyless through Vercel. */
export type FirebaseCredential =
  | { kind: "key"; clientEmail: string; privateKey: string }
  | ({ kind: "vercel-oidc" } & FederationSettings);

export interface FirebaseConfig {
  projectId: string;
  storageBucket?: string;
  /** undefined when talking to the emulator */
  credential?: FirebaseCredential;
  emulatorHost?: string;
}

interface ServiceAccount {
  projectId?: string;
  clientEmail: string;
  privateKey: string;
}

function readServiceAccount(): ServiceAccount | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (raw) {
    try {
      const text = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
      const json = JSON.parse(text) as { project_id?: string; client_email?: string; private_key?: string };
      if (json.client_email && json.private_key) {
        return { projectId: json.project_id, clientEmail: json.client_email, privateKey: json.private_key.replace(/\\n/g, "\n") };
      }
    } catch {
      /* fall through to the message below */
    }
    // Without this line a badly pasted key silently leaves the shop without its database. (Nothing secret is logged.)
    console.error("[firebase] FIREBASE_SERVICE_ACCOUNT is set but is not a usable service-account key. Paste the whole JSON file (or its base64). The shop is running without its database.");
    return null;
  }
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  if (clientEmail && privateKey) {
    return { projectId: process.env.FIREBASE_PROJECT_ID?.trim(), clientEmail, privateKey: privateKey.replace(/\\n/g, "\n") };
  }
  return null;
}

/** The keyless settings, or null when they are not there (or are half there, which is logged). */
function readFederation(): FederationSettings | null {
  const serviceAccount = process.env.FIREBASE_WIF_SERVICE_ACCOUNT?.trim();
  const projectNumber = process.env.FIREBASE_WIF_PROJECT_NUMBER?.trim();
  if (!serviceAccount && !projectNumber) return null;
  if (!serviceAccount || !projectNumber || !/^\d{6,20}$/.test(projectNumber) || !/^[^@\s]+@[^@\s]+\.iam\.gserviceaccount\.com$/.test(serviceAccount)) {
    console.error("[firebase] The keyless settings are incomplete or wrong. Set FIREBASE_WIF_SERVICE_ACCOUNT (the service account's email) and FIREBASE_WIF_PROJECT_NUMBER (digits only).");
    return null;
  }
  return {
    serviceAccount,
    projectNumber,
    poolId: process.env.FIREBASE_WIF_POOL_ID?.trim() || "vercel",
    providerId: process.env.FIREBASE_WIF_PROVIDER_ID?.trim() || "vercel",
  };
}

/** The project a service account belongs to, read from its address (name@PROJECT.iam.gserviceaccount.com). */
function projectOf(serviceAccount: string): string | undefined {
  return /@([a-z][a-z0-9-]*[a-z0-9])\.iam\.gserviceaccount\.com$/.exec(serviceAccount)?.[1];
}

let cached: FirebaseConfig | null | undefined;

/** The Firebase settings, or null when Firestore is not set up. */
export function getFirebaseConfig(): FirebaseConfig | null {
  if (cached !== undefined) return cached;
  const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST || undefined;
  const account = readServiceAccount();
  // a key, when there is one, wins over the keyless settings
  const federation = account ? null : readFederation();
  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    account?.projectId ||
    (federation ? projectOf(federation.serviceAccount) : undefined) ||
    process.env.GCLOUD_PROJECT ||
    (emulatorHost ? "demo-organicspices" : undefined);
  if (!projectId || (!account && !federation && !emulatorHost)) {
    cached = null;
    return cached;
  }
  let credential: FirebaseCredential | undefined;
  if (!emulatorHost) {
    if (account) credential = { kind: "key", clientEmail: account.clientEmail, privateKey: account.privateKey };
    else if (federation) credential = { kind: "vercel-oidc", ...federation };
  }
  cached = { projectId, storageBucket: process.env.FIREBASE_STORAGE_BUCKET?.trim() || undefined, credential, emulatorHost };
  return cached;
}

/** Which database the shop uses right now. */
export function backendMode(): BackendMode {
  if (getFirebaseConfig()) return "firestore";
  if (process.env.LOCAL_DATABASE === "1" && !process.env.VERCEL) return "local";
  return "off";
}

/** True when there is a database behind the shop (Firestore, or the local file database for trying things out). */
export function isBackendConfigured(): boolean {
  return backendMode() !== "off";
}

export class BackendNotConfiguredError extends Error {
  constructor() {
    super("The shop's database is not set up. The site is running with its built-in products and settings.");
    this.name = "BackendNotConfiguredError";
  }
}

/** The sign-in for /admin, or null when it is not set up. The password must be long enough to be worth having. */
export function adminLogin(): { email: string; password: string } | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || password.length < 10) return null;
  return { email, password };
}
