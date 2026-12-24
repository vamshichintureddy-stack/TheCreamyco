import { Order } from "@/lib/models";
import { handle, ok, requireAdmin } from "@/lib/http";
import { orderFilter } from "@/lib/order-filter";

export const GET = handle(async (req: Request) => {
  await requireAdmin("orders");
  const orders = await Order.find(orderFilter(new URL(req.url).searchParams)).sort({ createdAt: -1 }).limit(300).select("-history").lean();
  return ok({ orders });
});
