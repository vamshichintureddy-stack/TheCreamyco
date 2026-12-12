import { connectDB } from "@/lib/db";
import { Cart } from "@/lib/models";
import { handle, ok, requireUser, body } from "@/lib/http";
import { cartLines } from "@/lib/validators";
import { z } from "zod";

export const GET = handle(async () => {
  const u = await requireUser();
  await connectDB();
  const c = await Cart.findOne({ user: u.id }).lean();
  return ok({ items: c?.items ?? [] });
});

export const PUT = handle(async (req: Request) => {
  const u = await requireUser();
  const d = await body(req, z.object({ items: cartLines }));
  await connectDB();
  await Cart.updateOne({ user: u.id }, { items: d.items }, { upsert: true });
  return ok({ ok: true });
});
