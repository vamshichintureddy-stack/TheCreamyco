import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { handle, ok, requireUser, body } from "@/lib/http";
import { z } from "zod";
import { mobile } from "@/lib/validators";

export const GET = handle(async () => ok({ user: await getSessionUser() }));

export const PATCH = handle(async (req: Request) => {
  const u = await requireUser();
  const d = await body(req, z.object({ name: z.string().trim().min(2).max(80).optional(), mobile: mobile.optional(), whatsappOptIn: z.boolean().optional() }));
  await connectDB();
  const update: Record<string, unknown> = { ...d };
  if (d.mobile && d.mobile !== u.mobile) update.mobileVerified = false;
  await User.updateOne({ _id: u.id }, update);
  return ok({ ok: true });
});
