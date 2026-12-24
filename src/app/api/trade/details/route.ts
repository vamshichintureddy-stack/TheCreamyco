import { TradeAccount } from "@/lib/models";
import { handle, ok, body, audit } from "@/lib/http";
import { tradeDetailsSchema } from "@/lib/validators";
import { requireTrade } from "@/lib/trade";

/** A retailer or distributor updates their own business details. */
export const PUT = handle(async (req: Request) => {
  const { user, account } = await requireTrade();
  const { gst, ...d } = await body(req, tradeDetailsSchema);
  await TradeAccount.updateOne({ _id: account._id, user: user.id }, gst ? { $set: { ...d, gst } } : { $set: d, $unset: { gst: 1 } });
  await audit(user, "update-own-details", "trade", account._id, undefined, req);
  return ok({ ok: true });
});
