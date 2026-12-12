import "server-only";
import crypto from "crypto";
import Razorpay from "razorpay";

export function razorpayStatus() {
  const id = process.env.RAZORPAY_KEY_ID || "";
  const secret = process.env.RAZORPAY_KEY_SECRET || "";
  const live = id.startsWith("rzp_live_");
  if (!id || !secret) return { ready: false as const, reason: "Online payments are not configured yet." };
  if (live && process.env.PAYMENTS_LIVE_ENABLED !== "true")
    return { ready: false as const, reason: "Live payments are disabled until merchant verification is complete." };
  return { ready: true as const, mode: live ? "live" : "test", keyId: id };
}

let client: Razorpay | null = null;
export function rzp() {
  const s = razorpayStatus();
  if (!s.ready) throw new Error(s.reason);
  client ??= new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
  return client;
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/** Checkout signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret) */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqual(expected, signature);
}

/** Webhook signature: HMAC_SHA256(raw body, webhook secret) */
export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}
