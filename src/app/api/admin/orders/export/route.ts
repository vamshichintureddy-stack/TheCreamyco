import { Order } from "@/lib/models";
import { handle, requireAdmin } from "@/lib/http";

const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export const GET = handle(async (req: Request) => {
  await requireAdmin("orders");
  const u = new URL(req.url);
  const f: Record<string, unknown> = {};
  const from = u.searchParams.get("from");
  const to = u.searchParams.get("to");
  if (from || to) f.createdAt = { ...(from ? { $gte: new Date(from) } : {}), ...(to ? { $lte: new Date(to + "T23:59:59") } : {}) };
  const orders = await Order.find(f).sort({ createdAt: -1 }).lean();
  const head = ["Order No", "Date", "Customer", "Mobile", "Email", "Items", "Subtotal", "Discount", "Distance km", "Chargeable km", "Delivery fee", "Handling fee", "Delivery GST", "Total", "Payment status", "Payment ID", "Order status", "Zone", "PIN"];
  const rows = orders.map((o) =>
    [
      o.orderNo,
      new Date(o.createdAt as unknown as string).toISOString(),
      o.customer?.name,
      o.customer?.mobile,
      o.customer?.email,
      o.items.map((i) => `${i.name} ${i.variantLabel} x${i.qty}`).join("; "),
      o.subtotal,
      o.discount,
      o.charges?.distanceKm ?? o.deliveryLocation?.distanceKm,
      o.charges?.chargeableKm,
      o.deliveryFee,
      o.handlingFee,
      o.deliveryGst,
      o.total,
      o.paymentStatus,
      o.razorpayPaymentId,
      o.status,
      o.zone?.name,
      o.address?.pincode,
    ].map(cell).join(",")
  );
  return new Response([head.map(cell).join(","), ...rows].join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="orders-${Date.now()}.csv"` },
  });
});
