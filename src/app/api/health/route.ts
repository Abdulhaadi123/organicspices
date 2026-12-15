import { NextResponse } from "next/server";
import { db } from "@/server/db";
import { adminLogin, backendMode, getFirebaseConfig } from "@/server/firebase/config";
import { isStorageConfigured } from "@/server/storage";

export const dynamic = "force-dynamic";

/** What went wrong, in words that help the owner and say nothing about keys. The real message goes to the server log. */
function explain(error: unknown): string {
  const text = `${(error as { code?: unknown })?.code ?? ""} ${error instanceof Error ? error.message : String(error)}`;
  if (/No Vercel OIDC token|OIDC token/i.test(text)) return "Vercel gave the shop no token. In Vercel turn on Settings, Security, Secure Backend Access with OIDC Federation, then redeploy.";
  if (/NOT_FOUND|\b5 NOT_FOUND|does not exist/i.test(text)) return "The Firestore database was not found. In Firebase open Firestore Database and press Create database.";
  if (/PERMISSION_DENIED|\b7 PERMISSION|insufficient permission/i.test(text)) return "Google refused access. Check that the service account is the firebase-adminsdk one, and that its Workload Identity grant uses the right subject.";
  if (/invalid_grant|unauthorized_client|invalid_target|Unable to (impersonate|exchange)|sts\.googleapis|iamcredentials|audience|issuer/i.test(text)) return "Google did not accept the Vercel token. Check the issuer, the allowed audience, the attribute condition and the grant's subject (they must use your Vercel team name and the project name).";
  if (/timed out/i.test(text)) return "The database did not answer in time. Try again in a minute.";
  return "The database check failed. Open the Vercel logs and search for [health].";
}

let last: { at: number; body: Record<string, unknown>; status: number } | null = null;

/**
 * Which parts of the shop's backend are switched on, and whether the database really answers (one tiny read).
 * It never says anything about the keys themselves, and it is remembered for a few seconds so it cannot be used to hammer the database.
 */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (last && Date.now() - last.at < 10_000) return NextResponse.json(last.body, { status: last.status, headers });
  const mode = backendMode();
  const credentials = getFirebaseConfig()?.credential?.kind ?? (mode === "local" ? "local-file" : "none");
  const body: Record<string, unknown> = { status: "off", database: mode === "off" ? "off" : "unknown", credentials, imported: null, adminLogin: !!adminLogin(), photos: isStorageConfigured() };
  let status = 200;
  if (mode !== "off") {
    try {
      const read = db().collection("meta").doc("import").get();
      const snap = await Promise.race([read, new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timed out")), 8000))]);
      body.database = "ok";
      body.imported = snap.exists;
      body.status = "ok";
    } catch (error) {
      console.error("[health] database check failed:", error instanceof Error ? error.message.slice(0, 300) : String(error).slice(0, 300));
      body.database = "error";
      body.status = "error";
      body.problem = explain(error);
      status = 503;
    }
  }
  last = { at: Date.now(), body, status };
  return NextResponse.json(body, { status, headers });
}
