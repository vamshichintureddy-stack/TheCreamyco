import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { body, handle, ok, HttpError, clientIp } from "@/lib/http";
import { hashPassword, sha256 } from "@/lib/auth";
import { password } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

export const POST = handle(async (req: Request) => {
  rateLimit(`reset:${clientIp(req)}`, 10, 15 * 60_000);
  const d = await body(req, z.object({ email: z.string().email(), token: z.string().min(20), password }));
  await connectDB();
  const user = await User.findOne({ email: d.email.toLowerCase(), resetToken: sha256(d.token), resetTokenExpires: { $gt: new Date() } });
  if (!user) throw new HttpError(400, "This reset link is invalid or has expired.");
  user.passwordHash = await hashPassword(d.password);
  user.resetToken = undefined;
  user.resetTokenExpires = undefined;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1; // sign out other sessions
  await user.save();
  return ok({ ok: true });
});
