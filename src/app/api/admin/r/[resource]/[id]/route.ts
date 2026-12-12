import { Types } from "mongoose";
import { RESOURCES } from "@/lib/admin-resources";
import { handle, ok, requireAdmin, HttpError, audit } from "@/lib/http";
import { StockMovement, Order } from "@/lib/models";
import { notifyBackInStock } from "@/lib/notify";

type Ctx = { params: Promise<{ resource: string; id: string }> };

export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const { resource, id } = await ctx.params;
  if (!Types.ObjectId.isValid(id)) throw new HttpError(404, "Not found");
  const r = RESOURCES[resource];
  if (!r) throw new HttpError(404, "Unknown resource");
  await requireAdmin(r.module);
  const item = await r.model.findById(id).lean();
  if (!item) throw new HttpError(404, "Not found");
  return ok({ item });
});

export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const { resource, id } = await ctx.params;
  if (!Types.ObjectId.isValid(id)) throw new HttpError(404, "Not found");
  const r = RESOURCES[resource];
  if (!r) throw new HttpError(404, "Unknown resource");
  const admin = await requireAdmin(r.module);
  const isPartial = resource === "enquiries";
  const data = r.schema.parse(await req.json());
  const before = resource === "products" ? await r.model.findById(id).lean() : null;
  const item = await r.model.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!item) throw new HttpError(404, "Not found");
  // Stock edits from the product form are logged as adjustments.
  if (before) {
    for (const v of (item as any).variants ?? []) {
      const old = (before as any).variants?.find((x: any) => x.sku === v.sku);
      const diff = (v.stock ?? 0) - (old?.stock ?? 0);
      if (diff) await StockMovement.create({ product: id, sku: v.sku, change: diff, reason: "adjustment", note: "Edited in product form", by: admin.id, balanceAfter: v.stock });
    }
  }
  if (resource === "products") await notifyBackInStock(id).catch((e) => console.error("[notify]", e));
  await audit(admin, isPartial ? "update-status" : "update", resource, id, undefined, req);
  return ok({ item });
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  const { resource, id } = await ctx.params;
  if (!Types.ObjectId.isValid(id)) throw new HttpError(404, "Not found");
  const r = RESOURCES[resource];
  if (!r) throw new HttpError(404, "Unknown resource");
  const admin = await requireAdmin(r.module);
  const permanent = new URL(req.url).searchParams.get("permanent") === "1";
  if (resource === "products" && permanent) {
    // Permanent delete is only allowed for products that were never ordered, so past orders stay intact.
    if (await Order.exists({ "items.product": id }))
      throw new HttpError(409, "This product is part of past orders, so it can't be deleted. Archive it instead to hide it from the shop.");
    await r.model.deleteOne({ _id: id });
    await StockMovement.deleteMany({ product: id });
    await audit(admin, "delete", resource, id, undefined, req);
    return ok({ ok: true, deleted: true });
  }
  if (resource === "products") {
    // Products are archived (not deleted) so past orders keep their references.
    await r.model.updateOne({ _id: id }, { status: "archived" });
  } else {
    await r.model.deleteOne({ _id: id });
  }
  await audit(admin, resource === "products" ? "archive" : "delete", resource, id, undefined, req);
  return ok({ ok: true });
});
