import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { handle, ok, requireUser, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

export const GET = handle(async (req: Request) => {
  const u = await requireUser();
  rateLimit(`orders:${u.id}:${clientIp(req)}`, 60, 60_000);
  await connectDB();
  const orders = await Order.find({ user: u.id }).sort({ createdAt: -1 }).limit(100).select("-history").lean();
  return ok({ orders });
});
