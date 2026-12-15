import { adminHandle } from "@/server/admin-route";
import { listSavedContent } from "@/server/content";
import { ok } from "@/server/http";

/** The pages whose text the owner has changed. Pages not listed use the built-in text. */
export const GET = adminHandle(async () => ok({ saved: await listSavedContent() }));
