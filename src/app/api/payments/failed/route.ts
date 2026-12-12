import { handle, ok, body, clientIp } from "@/lib/http";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

// Records a client-reported failure for display only. It can never mark an order as paid.
export const POST = handle(async (req: Request) => {
  rateLimit(`pfail:${clientIp(req)}`, 15, 60_000);
  const d = await body(req, z.object({ razorpay_order_id: z.string().regex(/^order_[A-Za-z0-9]+$/), reason: z.string().max(300).optional() }));
  await connectDB();
  await Order.updateOne(
    { razorpayOrderId: d.razorpay_order_id, paymentStatus: "pending" },
    { $push: { history: { status: "Payment attempt failed", at: new Date(), by: "customer", note: d.reason } } }
  );
  return ok({ ok: true });
});
