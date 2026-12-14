import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { body, handle, ok, HttpError, clientIp } from "@/lib/http";
import { registerSchema } from "@/lib/validators";
import { createSession, hashPassword, randomToken, sha256 } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { queueEmail, emailLayout, escHtml } from "@/lib/notify";
import { SITE } from "@/lib/site";

export const POST = handle(async (req: Request) => {
  rateLimit(`reg:${clientIp(req)}`, 5, 15 * 60_000);
  const d = await body(req, registerSchema);
  await connectDB();
  if (await User.exists({ email: d.email })) throw new HttpError(409, "An account with this email already exists. Please sign in.");
  const token = randomToken();
  const user = await User.create({
    name: d.name,
    email: d.email,
    mobile: d.mobile,
    passwordHash: await hashPassword(d.password),
    role: "customer",
    emailToken: sha256(token),
    emailTokenExpires: new Date(Date.now() + 24 * 3600_000),
  });
  const link = `${SITE.url}/verify-email?token=${token}&email=${encodeURIComponent(d.email)}`;
  const n = await queueEmail(
    d.email,
    "Verify your email — THE CREAMY CO",
    emailLayout("Welcome to THE CREAMY CO", `<p>Hi ${escHtml(d.name)}, please confirm your email address.</p><p><a href="${link}" style="background:#17213D;color:#F6F0E5;padding:12px 20px;border-radius:999px;text-decoration:none">Verify email</a></p><p style="font-size:12px">This link expires in 24 hours.</p>`)
  );
  await createSession(user);
  return ok({ ok: true, verificationEmail: n.status }, 201);
});
