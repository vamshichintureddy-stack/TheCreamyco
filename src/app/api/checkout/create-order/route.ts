import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { handle, ok, body, HttpError, clientIp } from "@/lib/http";
import { checkoutSchema } from "@/lib/validators";
import { getSessionUser } from "@/lib/auth";
import { placeOrder } from "@/lib/place-order";
import { rateLimit } from "@/lib/rate-limit";

export const POST = handle(async (req: Request) => {
  rateLimit(`co:${clientIp(req)}`, 10, 10 * 60_000);
  const d = await body(req, checkoutSchema);
  await connectDB();
  const user = await getSessionUser();

  // Cash on delivery holds stock with no payment, so cap how many open COD orders one phone number can have.
  if (d.paymentMethod === "cod") {
    rateLimit(`co-cod:${d.customer.mobile}`, 5, 60 * 60_000);
    const open = await Order.countDocuments({
      paymentMethod: "cod",
      paymentStatus: "cod_pending",
      channel: { $ne: "wholesale" },
      status: { $nin: ["Delivered", "Cancelled"] },
      $or: [{ "customer.mobile": d.customer.mobile }, ...(user ? [{ user: user.id }] : [])],
    });
    if (open >= 3) throw new HttpError(429, "You already have 3 cash-on-delivery orders on the way. Please pay online, or call us to place a bigger order.");
  }
  return ok(await placeOrder(d, user));
});
