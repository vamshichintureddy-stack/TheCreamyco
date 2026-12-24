import { TradeAccount, WholesalePrice } from "@/lib/models";
import { handle, ok, requireAdmin } from "@/lib/http";

export const GET = handle(async (req: Request) => {
  await requireAdmin("trade");
  const u = new URL(req.url).searchParams;
  const f: Record<string, unknown> = {};
  if (["retailer", "distributor"].includes(u.get("kind") ?? "")) f.kind = u.get("kind");
  if (u.get("status")) f.status = String(u.get("status"));
  const q = u.get("q")?.trim().slice(0, 80);
  if (q) {
    const rx = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    f.$or = [{ businessName: rx }, { fullName: rx }, { applicationId: rx }, { mobile: rx }, { email: rx }, { area: rx }];
  }
  const items = await TradeAccount.find(f).sort({ createdAt: -1 }).limit(500).lean();
  const counts = await WholesalePrice.aggregate([{ $match: { account: { $in: items.map((i) => i._id) } } }, { $group: { _id: "$account", n: { $sum: 1 } } }]);
  const map = new Map(counts.map((c) => [String(c._id), c.n]));
  return ok({ items: items.map((i) => ({ ...i, prices: map.get(String(i._id)) ?? 0 })) });
});
