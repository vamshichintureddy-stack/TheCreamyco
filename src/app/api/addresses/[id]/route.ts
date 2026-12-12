import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Address } from "@/lib/models";
import { handle, ok, requireUser, body, HttpError } from "@/lib/http";
import { addressSchema } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const u = await requireUser();
  const { id } = await ctx.params;
  if (!Types.ObjectId.isValid(id)) throw new HttpError(404, "Address not found");
  const d = await body(req, addressSchema);
  await connectDB();
  await Address.updateOne({ _id: id, user: u.id }, d);
  return ok({ ok: true });
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const u = await requireUser();
  const { id } = await ctx.params;
  if (!Types.ObjectId.isValid(id)) throw new HttpError(404, "Address not found");
  await connectDB();
  await Address.deleteOne({ _id: id, user: u.id });
  return ok({ ok: true });
});
