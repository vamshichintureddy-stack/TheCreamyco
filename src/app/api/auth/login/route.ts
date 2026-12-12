import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { body, handle, ok, HttpError, clientIp } from "@/lib/http";
import { loginSchema } from "@/lib/validators";
import { checkPassword, createSession, ADMIN_ROLES } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import type { Role } from "@/lib/models";

export const POST = handle(async (req: Request) => {
  const d = await body(req, loginSchema);
  rateLimit(`login:${clientIp(req)}`, 10, 15 * 60_000);
  rateLimit(`login:${d.email}`, 8, 15 * 60_000);
  await connectDB();
  const user = await User.findOne({ email: d.email });
  if (!user || !user.active || !(await checkPassword(d.password, user.passwordHash)))
    throw new HttpError(401, "Email or password is incorrect.");
  const adminArea = new URL(req.url).searchParams.get("area") === "admin";
  if (adminArea && !ADMIN_ROLES.includes(user.role as Role)) throw new HttpError(403, "This account does not have admin access.");
  user.lastLoginAt = new Date();
  await user.save();
  await createSession(user);
  return ok({ ok: true, role: user.role });
});
