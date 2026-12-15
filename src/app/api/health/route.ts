import { NextResponse } from "next/server";
import { adminLogin, backendMode } from "@/server/firebase/config";
import { isStorageConfigured } from "@/server/storage";

/** Which parts of the shop's backend are switched on. It never says anything about the keys themselves. */
export function GET() {
  return NextResponse.json({ database: backendMode(), adminLogin: !!adminLogin(), photos: isStorageConfigured() }, { headers: { "Cache-Control": "no-store" } });
}
