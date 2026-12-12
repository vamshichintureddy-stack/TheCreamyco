import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { body, handle, ok, HttpError } from "@/lib/http";
import { sha256 } from "@/lib/auth";
import { z } from "zod";

export const POST = handle(async (req: Request) => {
  const d = await body(req, z.object({ email: z.string().email(), token: z.string().min(20) }));
  await connectDB();
  const r = await User.updateOne(
    { email: d.email.toLowerCase(), emailToken: sha256(d.token), emailTokenExpires: { $gt: new Date() } },
    { emailVerified: true, $unset: { emailToken: 1, emailTokenExpires: 1 } }
  );
  if (!r.modifiedCount) throw new HttpError(400, "This verification link is invalid or has expired.");
  return ok({ ok: true });
});
