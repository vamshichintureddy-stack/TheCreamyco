import { Types } from "mongoose";
import { Order } from "@/lib/models";
import { handle, ok, requireAdmin, HttpError, audit, body } from "@/lib/http";
import { rzp } from "@/lib/razorpay";
import { restoreStock } from "@/lib/orders";
import { notifyStatus } from "@/lib/notify";
import { z } from "zod";

export const POST = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const admin = await requireAdmin("refunds");
  const { id } = await ctx.params;
  const d = await body(req, z.object({ amount: z.coerce.number().positive().optional(), reason: z.string().max(300).optional(), restock: z.boolean().default(true) }));
  if (!Types.ObjectId.isValid(id)) throw new HttpError(404, "Order not found");
  const current = await Order.findById(id).lean();
  if (!current) throw new HttpError(404, "Order not found");
  if (current.paymentStatus !== "paid" || !current.razorpayPaymentId) throw new HttpError(400, "Only paid orders can be refunded.");
  const amount = d.amount ?? current.total ?? 0;
  if (amount > (current.total ?? 0)) throw new HttpError(400, "Refund can't exceed the amount paid.");
  // Claim the order atomically: only one request can move it out of "paid".
  const o = await Order.findOneAndUpdate({ _id: id, paymentStatus: "paid" }, { paymentStatus: "refund_initiated" }, { new: true });
  if (!o) throw new HttpError(409, "A refund for this order is already in progress.");
  let refund;
  try {
    refund = await rzp().payments.refund(o.razorpayPaymentId!, { amount: Math.round(amount * 100), notes: { orderNo: o.orderNo, reason: d.reason || "" } });
  } catch (e) {
    await Order.updateOne({ _id: id, paymentStatus: "refund_initiated" }, { paymentStatus: "paid" });
    throw new HttpError(502, `Razorpay refused the refund: ${(e as { error?: { description?: string } })?.error?.description || "please try again"}`);
  }
  o.paymentStatus = "refund_initiated";
  o.status = "Refund Initiated";
  o.history.push({ status: "Refund Initiated", at: new Date(), by: admin.email, note: `${refund.id} · ₹${amount}${d.reason ? " · " + d.reason : ""}` });
  await o.save();
  if (d.restock) await restoreStock(id, admin.id);
  notifyStatus(id);
  await audit(admin, "refund", "orders", id, { amount, refundId: refund.id }, req);
  return ok({ ok: true, refundId: refund.id });
});
