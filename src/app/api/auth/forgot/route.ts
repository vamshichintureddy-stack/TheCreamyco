import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { body, handle, ok, clientIp } from "@/lib/http";
import { randomToken, sha256 } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { queueEmail, emailLayout } from "@/lib/notify";
import { SITE } from "@/lib/site";
import { z } from "zod";

export const POST = handle(async (req: Request) => {
  rateLimit(`forgot:${clientIp(req)}`, 5, 30 * 60_000);
  const d = await body(req, z.object({ email: z.string().trim().toLowerCase().email() }));
  await connectDB();
  const user = await User.findOne({ email: d.email, active: true });
  if (user) {
    const token = randomToken();
    user.resetToken = sha256(token);
    user.resetTokenExpires = new Date(Date.now() + 60 * 60_000);
    await user.save();
    const link = `${SITE.url}/reset-password?token=${token}&email=${encodeURIComponent(d.email)}`;
    const sent = await queueEmail(d.email, "Reset your password — THE CREAMY CO", emailLayout("Reset your password", `<p>Use the link below within 1 hour.</p><p><a href="${link}">Choose a new password</a></p><p style="font-size:12px">If you didn't ask for this, ignore this email.</p>`));
    // Until an email provider is set up, print the link on the dev server so the flow can still be tested.
    if (sent.status !== "sent" && process.env.NODE_ENV !== "production") console.info(`[dev] password reset link for ${d.email}: ${link}`);
  }
  // Same response either way so emails can't be enumerated.
  return ok({ ok: true });
});
