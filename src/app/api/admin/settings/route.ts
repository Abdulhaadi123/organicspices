import { adminHandle } from "@/server/admin-route";
import { ok, readBody } from "@/server/http";
import { getSavedSettings, saveSettings, settingsPatchSchema } from "@/server/settings";

export const GET = adminHandle(async () => ok({ settings: await getSavedSettings() }));

export const PATCH = adminHandle(async (req) => ok({ settings: await saveSettings(await readBody(req, settingsPatchSchema)) }));
