import { connectDB } from "@/lib/db";
import { Address } from "@/lib/models";
import { handle, ok, requireUser, body } from "@/lib/http";
import { addressSchema } from "@/lib/validators";

export const GET = handle(async () => {
  const u = await requireUser();
  await connectDB();
  return ok({ addresses: await Address.find({ user: u.id }).sort({ isDefault: -1, updatedAt: -1 }).lean() });
});

export const POST = handle(async (req: Request) => {
  const u = await requireUser();
  const d = await body(req, addressSchema);
  await connectDB();
  if ((await Address.countDocuments({ user: u.id })) >= 10) return ok({ error: "You can save up to 10 addresses." }, 400);
  const a = await Address.create({ ...d, user: u.id });
  return ok({ address: a }, 201);
});
