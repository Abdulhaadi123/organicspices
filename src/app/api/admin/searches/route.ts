import { NextResponse } from "next/server";
import { adminHandle } from "@/server/admin-route";
import { ok } from "@/server/http";
import { clearSearches, searchReport, searchesCsv } from "@/server/searches";

export const GET = adminHandle(async (req) => {
  const params = new URL(req.url).searchParams;
  const days = Math.max(0, Math.min(365, Number(params.get("days") ?? 30) || 0));
  const report = await searchReport(days);
  if (params.get("format") !== "csv") return ok({ report });
  return new NextResponse(searchesCsv(report), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="searches.csv"', "Cache-Control": "no-store" } });
});

/** Empty the whole list. */
export const DELETE = adminHandle(async () => ok({ removed: await clearSearches() }));
