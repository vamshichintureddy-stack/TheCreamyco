import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { body, handle, ok, requireUser, HttpError } from "@/lib/http";
import { sha256 } from "@/lib/auth";
import { z } from "zod";

export const POST = handle(async (req: Request) => {
  const u = await requireUser();
  const d = await body(req, z.object({ code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code") }));
  await connectDB();
  const user = await User.findById(u.id);
  if (!user?.otpHash || !user.otpExpires || user.otpExpires < new Date()) throw new HttpError(400, "Code expired. Please request a new one.");
  if ((user.otpAttempts ?? 0) >= 5) throw new HttpError(429, "Too many attempts. Request a new code.");
  if (user.otpHash !== sha256(d.code + u.id)) {
    user.otpAttempts = (user.otpAttempts ?? 0) + 1;
    await user.save();
    throw new HttpError(400, "That code isn't right.");
  }
  user.mobileVerified = true;
  user.otpHash = undefined;
  user.otpExpires = undefined;
  await user.save();
  return ok({ ok: true });
});
