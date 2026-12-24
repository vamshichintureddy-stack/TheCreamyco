import { handle, ok, requireAdmin, audit, HttpError } from "@/lib/http";
import { saveMedia } from "@/lib/media";

/** Stores a file in the database. Used when Cloudinary is not set up. */
export const POST = handle(async (req: Request) => {
  const admin = await requireAdmin("content");
  const fd = await req.formData().catch(() => { throw new HttpError(413, "This file is too large. The limit is 4 MB."); });
  const url = await saveMedia(fd.get("file"), { folder: String(fd.get("folder") || "gallery").slice(0, 40), by: admin.id, pdf: true });
  await audit(admin, "upload", "media", url, undefined, req);
  return ok({ url }, 201);
});
