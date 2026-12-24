import { quote } from "@/lib/pricing";
import { handle, ok, body } from "@/lib/http";
import { cartLines } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { requireTrade, tradePricing } from "@/lib/trade";
import { z } from "zod";

export const POST = handle(async (req: Request) => {
  const { user, account } = await requireTrade();
  rateLimit(`trade-quote:${user.id}`, 60, 60_000);
  const d = await body(req, z.object({ items: cartLines.min(1), pincode: z.string().max(6).optional() }));
  const q = await quote(d.items, d.pincode, undefined, false, undefined, undefined, await tradePricing(account._id));
  return ok({ ...q, items: q.items.map((i) => ({ ...i, product: String(i.product) })) });
});
