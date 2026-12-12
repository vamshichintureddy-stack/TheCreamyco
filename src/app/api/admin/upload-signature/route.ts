import crypto from "crypto";
import { handle, ok, requireAdmin, HttpError, body } from "@/lib/http";
import { z } from "zod";

// Signed direct-to-Cloudinary uploads. The API secret never leaves the server.
export const POST = handle(async (req: Request) => {
  await requireAdmin("content");
  const { folder } = await body(req, z.object({ folder: z.enum(["products", "gallery", "events", "catalogues", "brand"]) }));
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) throw new HttpError(503, "Media uploads need Cloudinary credentials. You can paste image URLs meanwhile.");
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { folder: `thecreamyco/${folder}`, timestamp };
  const toSign = Object.entries(params).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("&");
  const signature = crypto.createHash("sha1").update(toSign + secret).digest("hex");
  return ok({ cloudName: cloud, apiKey: key, timestamp, folder: params.folder, signature });
});
