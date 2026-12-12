import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";
import { handle, ok, requireUser, HttpError, body, clientIp } from "@/lib/http";
import { CUSTOMER_CANCELLABLE, restoreStock } from "@/lib/orders";
import { rzp } from "@/lib/razorpay";
import { notifyStatus } from "@/lib/notify";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

export const POST = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const u = await requireUser();
  rateLimit(`cancel:${u.id}:${clientIp(req)}`, 10, 10 * 60_000);
  const { id } = await ctx.params;
  if (!Types.ObjectId.isValid(id)) throw new HttpError(404, "Order not found.");
  const { reason } = await body(req, z.object({ reason: z.string().trim().max(300).optional() }));
  await connectDB();
  const o = await Order.findOne({ _id: id, user: u.id });
  if (!o) throw new HttpError(404, "Order not found.");
  if (!CUSTOMER_CANCELLABLE.includes(o.status)) throw new HttpError(400, "This order is already being prepared and can no longer be cancelled online. Please call us.");
  const now = new Date();
  o.cancelReason = reason;
  if (o.paymentStatus === "paid" && o.razorpayPaymentId) {
    const refund = await rzp().payments.refund(o.razorpayPaymentId, { amount: Math.round((o.total ?? 0) * 100), notes: { orderNo: o.orderNo, reason: reason || "customer cancellation" } });
    o.paymentStatus = "refund_initiated";
    o.status = "Refund Initiated";
    o.history.push({ status: "Cancelled", at: now, by: "customer", note: reason }, { status: "Refund Initiated", at: now, by: "system", note: refund.id });
  } else {
    o.status = "Cancelled";
    o.history.push({ status: "Cancelled", at: now, by: "customer", note: reason });
  }
  await o.save();
  await restoreStock(String(o._id));
  notifyStatus(String(o._id));
  return ok({ ok: true, status: o.status });
});
