import { connectDB } from "@/lib/db";
import { Product } from "@/lib/models";
import { handle, ok, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

// Public lookup used by cart/wishlist to refresh live price & stock.
export const POST = handle(async (req: Request) => {
  rateLimit(`prod:${clientIp(req)}`, 60, 60_000);
  const { ids } = z.object({ ids: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(60) }).parse(await req.json());
  await connectDB();
  const products = await Product.find({ _id: { $in: ids }, status: "active" })
    .select("name slug images accent flavour variants isPlaceholder")
    .lean();
  return ok({ products });
});

// A few in-stock flavours for the "add something else" row in the cart.
export const GET = handle(async (req: Request) => {
  rateLimit(`prod-suggest:${clientIp(req)}`, 60, 60_000);
  await connectDB();
  const products = await Product.find({ status: "active", isPlaceholder: { $ne: true } })
    .sort({ featured: -1, sortOrder: 1, createdAt: 1 })
    .limit(24)
    .select("name slug images accent variants")
    .lean();
  return ok({ products });
});
