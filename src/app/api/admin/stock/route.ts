import { Product, StockMovement } from "@/lib/models";
import { handle, ok, requireAdmin, HttpError, audit, body } from "@/lib/http";
import { z } from "zod";
import { notifyBackInStock } from "@/lib/notify";

export const GET = handle(async (req: Request) => {
  await requireAdmin("inventory");
  const pid = new URL(req.url).searchParams.get("product");
  const moves = await StockMovement.find(pid ? { product: pid } : {}).sort({ createdAt: -1 }).limit(200).populate("product", "name").lean();
  return ok({ moves });
});

export const POST = handle(async (req: Request) => {
  const admin = await requireAdmin("inventory");
  const d = await body(req, z.object({ productId: z.string(), sku: z.string(), change: z.coerce.number().int().refine((n) => n !== 0), reason: z.enum(["adjustment", "restock"]), note: z.string().max(200).optional() }));
  const filter: Record<string, unknown> = { _id: d.productId, "variants.sku": d.sku };
  if (d.change < 0) filter.variants = { $elemMatch: { sku: d.sku, stock: { $gte: -d.change } } };
  const p = await Product.findOneAndUpdate(filter, { $inc: { "variants.$.stock": d.change } }, { new: true });
  if (!p) throw new HttpError(400, "Stock can't go below zero.");
  const v = p.variants.find((x) => x.sku === d.sku);
  await StockMovement.create({ product: p._id, sku: d.sku, change: d.change, reason: d.reason, note: d.note, by: admin.id, balanceAfter: v?.stock });
  if (d.change > 0) await notifyBackInStock(String(p._id)).catch((e) => console.error("[notify]", e));
  await audit(admin, "stock", "products", d.productId, d, req);
  return ok({ stock: v?.stock });
});
