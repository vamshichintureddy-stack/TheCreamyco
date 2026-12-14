import { Product, StockMovement } from "@/lib/models";
import { handle, ok, requireAdmin, HttpError, audit, body } from "@/lib/http";
import { getSessionUser, can } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { z } from "zod";
import { notifyBackInStock } from "@/lib/notify";

/** Stock can be changed by anyone who manages inventory or products (the Products page has quick stock controls too). */
async function requireStockAdmin() {
  const u = await getSessionUser();
  if (u && !can(u.role, "inventory") && can(u.role, "products")) {
    await connectDB();
    return u;
  }
  return requireAdmin("inventory");
}

export const GET = handle(async (req: Request) => {
  await requireAdmin("inventory");
  const pid = new URL(req.url).searchParams.get("product");
  const moves = await StockMovement.find(pid ? { product: pid } : {}).sort({ createdAt: -1 }).limit(200).populate("product", "name").lean();
  return ok({ moves });
});

const Body = z
  .object({
    productId: z.string(),
    sku: z.string(),
    /** Add or remove this many (e.g. +20, -3). */
    change: z.coerce.number().int().optional(),
    /** Or set the exact count in the freezer (0 = sold out). */
    set: z.coerce.number().int().min(0).max(100000).optional(),
    reason: z.enum(["adjustment", "restock"]).optional(),
    note: z.string().max(200).optional(),
  })
  .refine((d) => (d.set !== undefined) !== (d.change !== undefined && d.change !== 0), { message: "Give either a change or an exact stock count." });

export const POST = handle(async (req: Request) => {
  const admin = await requireStockAdmin();
  const d = await body(req, Body);

  let change: number;
  let p;
  if (d.set !== undefined) {
    // Exact count: only write if nobody changed it in between (an order may have just used some).
    const cur = await Product.findOne({ _id: d.productId, "variants.sku": d.sku }, { variants: 1 }).lean();
    const before = cur?.variants.find((x) => x.sku === d.sku)?.stock;
    if (before === undefined) throw new HttpError(404, "That size wasn't found.");
    change = d.set - before;
    if (change === 0) return ok({ stock: before });
    p = await Product.findOneAndUpdate(
      { _id: d.productId, variants: { $elemMatch: { sku: d.sku, stock: before } } },
      { $set: { "variants.$.stock": d.set } },
      { new: true },
    );
    if (!p) throw new HttpError(409, "Stock changed a moment ago (probably an order). Refresh and try again.");
  } else {
    change = d.change!;
    const filter: Record<string, unknown> = { _id: d.productId, "variants.sku": d.sku };
    if (change < 0) filter.variants = { $elemMatch: { sku: d.sku, stock: { $gte: -change } } };
    p = await Product.findOneAndUpdate(filter, { $inc: { "variants.$.stock": change } }, { new: true });
    if (!p) throw new HttpError(400, "Stock can't go below zero.");
  }

  const v = p.variants.find((x) => x.sku === d.sku);
  const reason = d.reason ?? (change > 0 ? "restock" : "adjustment");
  const note = d.note ?? (d.set === 0 ? "Marked sold out" : d.set !== undefined ? `Set to ${d.set}` : undefined);
  await StockMovement.create({ product: p._id, sku: d.sku, change, reason, note, by: admin.id, balanceAfter: v?.stock });
  if (change > 0) await notifyBackInStock(String(p._id)).catch((e) => console.error("[notify]", e));
  await audit(admin, "stock", "products", d.productId, d, req);
  return ok({ stock: v?.stock });
});
