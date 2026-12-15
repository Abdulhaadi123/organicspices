import { adminHandle } from "@/server/admin-route";
import { ok } from "@/server/http";
import { adminOverview } from "@/server/overview";

export const GET = adminHandle(async () => ok({ overview: await adminOverview() }));
