import { adminHandle } from "@/server/admin-route";
import { ApiError, ok } from "@/server/http";
import { enforceLimit } from "@/server/rate-limit";
import { isStorageConfigured, saveProductPhoto } from "@/server/storage";

/** Upload one product picture (multipart form, field "file"). Needs Cloudinary to be set up. */
export const POST = adminHandle(async (req) => {
  if (!isStorageConfigured()) throw new ApiError(503, "storage-off", "Photo upload is not set up yet. Add CLOUDINARY_URL (see the setup guide), or use the pictures already on the site.");
  await enforceLimit(req, "upload", 120, 3600, "That is a lot of uploads. Please try again in a little while.");
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new ApiError(422, "invalid", "Choose a picture to upload.");
  const url = await saveProductPhoto(Buffer.from(await file.arrayBuffer()), file.type);
  return ok({ url }, { status: 201 });
});
