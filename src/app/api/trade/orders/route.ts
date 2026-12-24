import { handle, ok, body, HttpError } from "@/lib/http";
import { addressSchema, cartLines } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { requireTrade, tradePricing } from "@/lib/trade";
import { placeOrder } from "@/lib/place-order";
import { z } from "zod";

/** Places a wholesale order at this account's own prices. */
export const POST = handle(async (req: Request) => {
  const { user, account } = await requireTrade();
  rateLimit(`trade-order:${user.id}`, 15, 10 * 60_000);
  const d = await body(req, z.object({ items: cartLines.min(1, "Add at least one flavour"), address: addressSchema, instructions: z.string().trim().max(400).optional(), paymentMethod: z.enum(["online", "cod"]) }));
  if (d.paymentMethod === "cod" && !account.allowPayOnDelivery) throw new HttpError(403, "Pay on delivery isn't switched on for your account. Please pay online or call us.");
  return ok(
    await placeOrder(
      { ...d, customer: { name: account.fullName, email: user.email, mobile: account.mobile }, whatsappOptIn: true, saveAddress: false },
      user,
      { ...(await tradePricing(account._id)), account: account._id, kind: account.kind, businessName: account.businessName, gst: account.gst }
    )
  );
});
