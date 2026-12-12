import { connectDB } from "@/lib/db";
import { handle, ok, body, HttpError, clientIp } from "@/lib/http";
import { verifyCheckoutSignature, rzp } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

// Called by the browser after Razorpay Checkout. We never trust it alone:
// the signature is verified AND the payment is fetched from Razorpay to confirm it was captured.
export const POST = handle(async (req: Request) => {
  rateLimit(`pverify:${clientIp(req)}`, 15, 60_000);
  const d = await body(
    req,
    z.object({
      razorpay_order_id: z.string().regex(/^order_[A-Za-z0-9]+$/),
      razorpay_payment_id: z.string().regex(/^pay_[A-Za-z0-9]+$/),
      razorpay_signature: z.string().min(10).max(256),
    })
  );
  if (!verifyCheckoutSignature(d.razorpay_order_id, d.razorpay_payment_id, d.razorpay_signature))
    throw new HttpError(400, "Payment signature could not be verified.");
  await connectDB();
  const p = await rzp().payments.fetch(d.razorpay_payment_id);
  if (p.order_id !== d.razorpay_order_id) throw new HttpError(400, "Payment does not belong to this order.");
  if (p.status !== "captured") {
    // Authorized but not yet captured (auto-capture pending) — the webhook will finalise it.
    return ok({ ok: true, state: "pending" });
  }
  const r = await markOrderPaid({
    razorpayOrderId: d.razorpay_order_id,
    paymentId: d.razorpay_payment_id,
    amountPaise: Number(p.amount),
    method: String(p.method),
    source: "checkout_verify",
    raw: { id: p.id, status: p.status, method: p.method },
  });
  if (!r.ok) throw new HttpError(409, "We couldn't confirm this payment automatically. Our team will review it.");
  return ok({ ok: true, state: "paid", orderId: String(r.order._id) });
});
