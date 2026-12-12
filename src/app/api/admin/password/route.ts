import { z } from "zod";
import { User } from "@/lib/models";
import { body, handle, ok, requireAdmin, HttpError, audit } from "@/lib/http";
import { checkPassword, hashPassword, createSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({ current: z.string().min(1), next: z.string().min(12, "Use at least 12 characters.").max(200) });

/** Lets any signed-in admin change their own password. Other sessions are signed out. */
export const POST = handle(async (req: Request) => {
  const admin = await requireAdmin("dashboard");
  rateLimit(`admin-pw:${admin.id}`, 6, 15 * 60_000);
  const d = await body(req, schema);
  const user = await User.findById(admin.id);
  if (!user || !(await checkPassword(d.current, user.passwordHash))) throw new HttpError(400, "Your current password is incorrect.");
  if (d.current === d.next) throw new HttpError(400, "Choose a password different from the current one.");
  user.passwordHash = await hashPassword(d.next);
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  await createSession(user);
  await audit(admin, "change-password", "users", admin.id, undefined, req);
  return ok({ ok: true });
});
