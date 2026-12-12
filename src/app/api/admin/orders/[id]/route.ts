import { Order, ORDER_STATUSES } from "@/lib/models";
import { handle, ok, requireAdmin, HttpError, audit, body } from "@/lib/http";
import { setOrderStatus } from "@/lib/orders";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (_req: Request, ctx: Ctx) => {
  await requireAdmin("orders");
  const o = await Order.findById((await ctx.params).id).lean();
  if (!o) throw new HttpError(404, "Order not found");
  return ok({ order: o });
});

const MANUAL = ORDER_STATUSES.filter((s) => !["Payment Confirmed", "Payment Failed", "Refund Initiated", "Refunded"].includes(s));

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const admin = await requireAdmin("orders");
  const { id } = await ctx.params;
  const d = await body(
    req,
    z.object({
      status: z.enum(MANUAL as [string, ...string[]]).optional(),
      note: z.string().max(300).optional(),
      deliveryInfo: z.object({ partner: z.string().max(80).optional(), contact: z.string().max(40).optional(), note: z.string().max(300).optional() }).optional(),
    })
  );
  if (d.deliveryInfo) await Order.updateOne({ _id: id }, { deliveryInfo: d.deliveryInfo });
  if (d.status) {
    try {
      await setOrderStatus(id, d.status as never, admin.email, d.note);
    } catch (e) {
      throw new HttpError(400, (e as Error).message);
    }
  }
  await audit(admin, "order-update", "orders", id, d, req);
  return ok({ order: await Order.findById(id).lean() });
});
