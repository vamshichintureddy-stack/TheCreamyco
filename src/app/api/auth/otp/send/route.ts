import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { handle, ok, requireUser, HttpError } from "@/lib/http";
import { sha256 } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { queueWhatsApp } from "@/lib/notify";

// Mobile OTP is delivered through the configured WhatsApp Business authentication template.
export const POST = handle(async () => {
  const u = await requireUser();
  rateLimit(`otp:${u.id}`, 3, 15 * 60_000);
  if (!process.env.WHATSAPP_ACCESS_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID)
    throw new HttpError(503, "Mobile verification isn't available yet. Our team is setting it up.");
  await connectDB();
  const code = String(crypto.randomInt(100000, 1000000));
  await User.updateOne({ _id: u.id }, { otpHash: sha256(code + u.id), otpExpires: new Date(Date.now() + 10 * 60_000), otpAttempts: 0 });
  const n = await queueWhatsApp(u.mobile, process.env.WHATSAPP_TEMPLATE_OTP || "creamy_otp", [code], undefined, code);
  if (n.status !== "sent") throw new HttpError(502, "We couldn't send the code. Please try again shortly.");
  return ok({ ok: true });
});
