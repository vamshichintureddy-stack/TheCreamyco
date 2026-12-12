import { connectDB } from "@/lib/db";
import { quote } from "@/lib/pricing";
import { handle, ok, body, clientIp } from "@/lib/http";
import { cartLines } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

export const POST = handle(async (req: Request) => {
  rateLimit(`quote:${clientIp(req)}`, 40, 60_000);
  const d = await body(req, z.object({ items: cartLines, pincode: z.string().optional(), couponCode: z.string().max(30).optional(), lat: z.number().min(-90).max(90).optional(), lng: z.number().min(-180).max(180).optional() }));
  await connectDB();
  const q = await quote(d.items, d.pincode, d.couponCode || undefined, false, d.lat, d.lng);
  return ok({ ...q, items: q.items.map((i) => ({ ...i, product: String(i.product) })) });
});
