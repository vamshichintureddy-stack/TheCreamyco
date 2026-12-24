import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { body, handle, ok, HttpError, clientIp, audit } from "@/lib/http";
import { loginSchema } from "@/lib/validators";
import { checkPassword, createSession, ADMIN_ROLES, type SessionUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import type { Role } from "@/lib/models";

// bcrypt hash of a random string, compared when no account matches so response time doesn't reveal which emails exist.
const DUMMY_HASH = "$2b$12$n899gKZXlqIrOTKGpM708O2gIruesBuGiate6S8NUYvtsxXVcPP6i";

export const POST = handle(async (req: Request) => {
  const d = await body(req, loginSchema);
  rateLimit(`login:${clientIp(req)}`, 10, 15 * 60_000);
  rateLimit(`login:${d.email}`, 8, 15 * 60_000);
  await connectDB();
  const user = await User.findOne({ email: d.email });
  const passOk = await checkPassword(d.password, user?.passwordHash || DUMMY_HASH);
  const staff = !!user && ADMIN_ROLES.includes(user.role as Role);
  const who = staff ? ({ id: String(user._id), email: user.email } as SessionUser) : null;
  if (!user || !user.active || !passOk) {
    if (who) await audit(who, "failed-sign-in", "login", undefined, undefined, req);
    throw new HttpError(401, "Email or password is incorrect.");
  }
  const adminArea = new URL(req.url).searchParams.get("area") === "admin";
  if (adminArea && !ADMIN_ROLES.includes(user.role as Role)) throw new HttpError(403, "This account does not have admin access.");
  user.lastLoginAt = new Date();
  await user.save();
  await createSession(user);
  if (who) await audit(who, "sign-in", "login", undefined, undefined, req);
  return ok({ ok: true, role: user.role });
});
