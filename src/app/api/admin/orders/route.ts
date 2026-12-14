import { Order } from "@/lib/models";
import { handle, ok, requireAdmin } from "@/lib/http";

export const GET = handle(async (req: Request) => {
  await requireAdmin("orders");
  const u = new URL(req.url);
  const f: Record<string, unknown> = {};
  const status = u.searchParams.get("status");
  const pay = u.searchParams.get("payment");
  const q = u.searchParams.get("q")?.trim();
  if (status) f.status = status;
  if (pay) f.paymentStatus = pay;
  const method = u.searchParams.get("method");
  if (method === "cod" || method === "online") f.paymentMethod = method === "cod" ? "cod" : { $ne: "cod" };
  const stage = u.searchParams.get("stage");
  if (stage === "new") { f.status = { $in: ["Order Placed", "Payment Confirmed"] }; f.paymentStatus = { $in: ["paid", "cod_pending"] }; }
  if (stage === "active") f.status = { $in: ["Order Accepted", "Preparing", "Ready for Dispatch", "Out for Delivery"] };
  if (q) {
    const rx = q.slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    f.$or = [{ orderNo: { $regex: rx, $options: "i" } }, { "customer.mobile": q }, { "customer.name": { $regex: rx, $options: "i" } }];
  }
  const from = u.searchParams.get("from");
  const to = u.searchParams.get("to");
  if (from || to) f.createdAt = { ...(from ? { $gte: new Date(from) } : {}), ...(to ? { $lte: new Date(to + "T23:59:59") } : {}) };
  const orders = await Order.find(f).sort({ createdAt: -1 }).limit(300).select("-history").lean();
  return ok({ orders });
});
