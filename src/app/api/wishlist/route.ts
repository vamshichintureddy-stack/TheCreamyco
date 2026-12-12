import { connectDB } from "@/lib/db";
import { Wishlist } from "@/lib/models";
import { handle, ok, requireUser, body } from "@/lib/http";
import { z } from "zod";

export const GET = handle(async () => {
  const u = await requireUser();
  await connectDB();
  const w = await Wishlist.findOne({ user: u.id }).lean();
  return ok({ products: w?.products ?? [] });
});

export const PUT = handle(async (req: Request) => {
  const u = await requireUser();
  const d = await body(req, z.object({ products: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(100) }));
  await connectDB();
  await Wishlist.updateOne({ user: u.id }, { products: [...new Set(d.products)] }, { upsert: true });
  return ok({ ok: true });
});
