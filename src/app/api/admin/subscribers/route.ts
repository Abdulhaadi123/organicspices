import { NextResponse } from "next/server";
import { adminHandle } from "@/server/admin-route";
import { listSubscribers, subscribersCsv } from "@/server/community";
import { ok } from "@/server/http";

export const GET = adminHandle(async (req) => {
  const subscribers = await listSubscribers();
  if (new URL(req.url).searchParams.get("format") !== "csv") return ok({ subscribers });
  return new NextResponse(subscribersCsv(subscribers), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="subscribers.csv"', "Cache-Control": "no-store" } });
});
