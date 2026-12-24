import "server-only";
import { istRange } from "./ist";

/** The same filters for the orders list and its exports. */
export function orderFilter(u: URLSearchParams) {
  const f: Record<string, unknown> = {};
  const status = u.get("status"), pay = u.get("payment"), method = u.get("method"), stage = u.get("stage"), channel = u.get("channel");
  if (status) f.status = status;
  if (pay) f.paymentStatus = pay;
  if (method === "cod" || method === "online") f.paymentMethod = method === "cod" ? "cod" : { $ne: "cod" };
  // Orders placed before wholesale ordering existed have no channel. They are all retail.
  if (channel === "wholesale" || channel === "retail") f.channel = channel === "wholesale" ? "wholesale" : { $ne: "wholesale" };
  if (stage === "new") { f.status = { $in: ["Order Placed", "Payment Confirmed"] }; f.paymentStatus = { $in: ["paid", "cod_pending"] }; }
  if (stage === "active") f.status = { $in: ["Order Accepted", "Preparing", "Ready for Dispatch", "Out for Delivery"] };
  const q = u.get("q")?.trim().slice(0, 80);
  if (q) {
    const rx = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    f.$or = [{ orderNo: rx }, { "customer.mobile": q }, { "customer.name": rx }, { "trade.businessName": rx }];
  }
  const range = istRange(u.get("from"), u.get("to"));
  if (range) f.createdAt = range;
  return f;
}
