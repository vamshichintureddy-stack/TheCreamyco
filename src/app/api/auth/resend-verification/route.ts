import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { handle, ok, requireUser } from "@/lib/http";
import { randomToken, sha256 } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { queueEmail, emailLayout } from "@/lib/notify";
import { SITE } from "@/lib/site";

export const POST = handle(async () => {
  const u = await requireUser();
  rateLimit(`resend:${u.id}`, 3, 30 * 60_000);
  await connectDB();
  const token = randomToken();
  await User.updateOne({ _id: u.id }, { emailToken: sha256(token), emailTokenExpires: new Date(Date.now() + 24 * 3600_000) });
  const link = `${SITE.url}/verify-email?token=${token}&email=${encodeURIComponent(u.email)}`;
  const n = await queueEmail(u.email, "Verify your email — THE CREAMY CO", emailLayout("Verify your email", `<p><a href="${link}">Verify email</a></p>`));
  return ok({ ok: true, status: n.status });
});
