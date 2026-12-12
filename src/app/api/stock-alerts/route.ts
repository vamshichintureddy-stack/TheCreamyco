import { z } from "zod";
import { connectDB } from "@/lib/db";
import { Product, StockAlert } from "@/lib/models";
import { body, handle, ok, HttpError, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

// "Email me when it's back": saves one request per product and email address.
export const POST = handle(async (req: Request) => {
  rateLimit(`alert:${clientIp(req)}`, 10, 10 * 60_000);
  const d = await body(req, z.object({ productId: z.string().regex(/^[a-f\d]{24}$/i), email: z.string().trim().toLowerCase().email("Enter a valid email address").max(120) }));
  await connectDB();
  if (!(await Product.exists({ _id: d.productId, status: "active" }))) throw new HttpError(404, "Product not found.");
  await StockAlert.updateOne({ product: d.productId, email: d.email }, { $set: { notifiedAt: null } }, { upsert: true });
  return ok({ ok: true });
});
