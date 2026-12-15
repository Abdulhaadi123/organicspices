import "server-only";
import { applicationDefault, cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { BackendNotConfiguredError, getFirebaseConfig } from "./config";
import { keepFederationFresh } from "./federation";

/**
 * Keyless sign-in only: before every use of Firebase, make sure Google's libraries have a current Vercel token to
 * exchange (see federation.ts). With a service-account key, or with the emulator, there is nothing to do.
 */
function keepSignedIn(): void {
  const cfg = getFirebaseConfig();
  const credential = cfg?.credential;
  if (cfg && credential?.kind === "vercel-oidc") {
    process.env.GOOGLE_APPLICATION_CREDENTIALS = keepFederationFresh(credential);
    // Tell Google's libraries the project id, so they do not wait for a "metadata server" that only exists inside Google's own data centres.
    process.env.GOOGLE_CLOUD_PROJECT ||= cfg.projectId;
  }
}

/**
 * The Firebase Admin SDK, used only on the server. Its privileges ignore Firestore rules, which is why the browser never
 * gets a key that can write anything: every change goes through a route that checks who is asking.
 */
function app(): App {
  keepSignedIn();
  const existing = getApps()[0];
  if (existing) return existing;
  const cfg = getFirebaseConfig();
  if (!cfg) throw new BackendNotConfiguredError();
  const c = cfg.credential;
  return initializeApp({
    projectId: cfg.projectId,
    ...(c?.kind === "key" ? { credential: cert({ projectId: cfg.projectId, clientEmail: c.clientEmail, privateKey: c.privateKey }) } : {}),
    // keyless: Google's default credentials (GOOGLE_APPLICATION_CREDENTIALS, set above) act as the service account
    ...(c?.kind === "vercel-oidc" ? { credential: applicationDefault(), serviceAccountId: c.serviceAccount } : {}),
  });
}

// While developing, Next reloads this module on every code change but the Firebase app (and its Firestore) lives on,
// and Firestore only accepts its settings once. Keeping the handle on `globalThis` makes a reload reuse it.
const shared = globalThis as typeof globalThis & { __osFirestore?: Firestore };

export function firestore(): Firestore {
  keepSignedIn();
  if (shared.__osFirestore) return shared.__osFirestore;
  const fs = getFirestore(app());
  try {
    // optional fields left undefined are simply not stored
    fs.settings({ ignoreUndefinedProperties: true });
  } catch {
    /* already configured by an earlier load of this module */
  }
  shared.__osFirestore = fs;
  return fs;
}
