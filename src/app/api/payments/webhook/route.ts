import { connectDB } from "@/lib/db";
import { Order, Payment, WebhookEvent } from "@/lib/models";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markOrderFailed, markOrderPaid } from "@/lib/orders";
import { notifyStatus } from "@/lib/notify";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") || "";
  if (!verifyWebhookSignature(raw, sig)) return new Response("invalid signature", { status: 400 });

  const evt = JSON.parse(raw);
  const eventId = req.headers.get("x-razorpay-event-id") || `${evt.event}:${evt.payload?.payment?.entity?.id ?? evt.payload?.refund?.entity?.id ?? evt.created_at}`;
  await connectDB();
  // Duplicate protection: unique index on eventId.
  try {
    await WebhookEvent.create({ provider: "razorpay", eventId, event: evt.event });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return Response.json({ ok: true, duplicate: true });
    throw e;
  }

  try {
    const pay = evt.payload?.payment?.entity;
    switch (evt.event) {
      case "payment.captured":
      case "order.paid":
        if (pay?.order_id)
          await markOrderPaid({ razorpayOrderId: pay.order_id, paymentId: pay.id, amountPaise: Number(pay.amount), method: pay.method, source: "webhook", raw: { id: pay.id, status: pay.status } });
        break;
      case "payment.failed":
        if (pay?.order_id) {
          await Payment.create({ razorpayOrderId: pay.order_id, razorpayPaymentId: pay.id, amount: pay.amount, status: "failed", source: "webhook", raw: { error: pay.error_description } });
          await markOrderFailed(pay.order_id, pay.error_description);
        }
        break;
      case "refund.processed": {
        const ref = evt.payload?.refund?.entity;
        if (!ref?.payment_id) break;
        const order = await Order.findOne({ razorpayPaymentId: ref.payment_id }).lean();
        if (!order) break;
        const refundedPaise = Number(pay?.amount_refunded ?? ref.amount ?? 0);
        const full = refundedPaise >= Math.round((order.total ?? 0) * 100);
        const o = await Order.findOneAndUpdate(
          { _id: order._id, paymentStatus: { $ne: "refunded" } },
          full
            ? { paymentStatus: "refunded", status: "Refunded", $push: { history: { status: "Refunded", at: new Date(), by: "webhook", note: ref.id } } }
            : { paymentStatus: "partially_refunded", $push: { history: { status: `Partial refund ₹${refundedPaise / 100}`, at: new Date(), by: "webhook", note: ref.id } } },
          { new: true }
        );
        if (o) notifyStatus(String(o._id));
        break;
      }
    }
    await WebhookEvent.updateOne({ eventId }, { processedAt: new Date() });
  } catch (e) {
    // Allow Razorpay to retry: remove the idempotency record and return 500.
    await WebhookEvent.deleteOne({ eventId });
    console.error("[webhook]", e);
    return new Response("error", { status: 500 });
  }
  return Response.json({ ok: true });
}
