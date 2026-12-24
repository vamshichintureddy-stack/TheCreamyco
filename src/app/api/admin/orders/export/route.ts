import { Order } from "@/lib/models";
import { audit, handle, requireAdmin } from "@/lib/http";
import { orderFilter } from "@/lib/order-filter";
import { istText } from "@/lib/ist";
import { xlsx } from "@/lib/xlsx";

const cell = (v: unknown) => {
  let s = String(v ?? "");
  // Stops a customer's text from running as a spreadsheet formula.
  if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
const HEAD = ["Order No", "Date (India)", "Type", "Business", "GST number", "Customer", "Mobile", "Email", "Items", "Units", "Subtotal", "Discount", "Coupon", "Delivery fee", "Handling fee", "Delivery GST", "GST in item prices", "Total", "How paid", "Payment status", "Paid on", "Payment ID", "Order status", "Area", "PIN", "Distance km"];

/** Sales export, as CSV or a real Excel file, using the same filters as the orders list. */
export const GET = handle(async (req: Request) => {
  const admin = await requireAdmin("orders");
  const u = new URL(req.url).searchParams;
  const orders = await Order.find(orderFilter(u)).sort({ createdAt: -1 }).limit(20000).lean();
  const rows = orders.map((o) => [
    o.orderNo, istText(o.createdAt), o.channel === "wholesale" ? "Wholesale" : "Retail", o.trade?.businessName, o.trade?.gst, o.customer?.name, o.customer?.mobile, o.customer?.email,
    o.items.map((i) => `${i.name} ${i.variantLabel} x${i.qty}`).join("; "), o.items.reduce((n, i) => n + (i.qty ?? 0), 0),
    o.subtotal, o.discount, o.couponCode, o.deliveryFee, o.handlingFee, o.deliveryGst, o.tax, o.total,
    o.paymentMethod === "cod" ? "Cash" : "Online", o.paymentStatus, istText(o.paidAt), o.razorpayPaymentId, o.status, o.address?.area, o.address?.pincode, o.charges?.distanceKm ?? o.deliveryLocation?.distanceKm,
  ]);
  const excel = u.get("format") === "xlsx";
  await audit(admin, "export", "orders", undefined, { rows: rows.length, format: excel ? "Excel" : "CSV" }, req);
  const name = `creamyco-sales-${istText(new Date()).slice(0, 10)}`;
  if (!excel)
    // The leading mark tells Excel the file is UTF-8, so names in Telugu or Hindi show correctly.
    return new Response("\ufeff" + [HEAD, ...rows].map((r) => r.map(cell).join(",")).join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"` } });
  const lines = orders.flatMap((o) => o.items.map((i) => [o.orderNo, istText(o.createdAt), o.channel === "wholesale" ? "Wholesale" : "Retail", i.name, i.variantLabel, i.sku, i.qty, i.price, i.lineTotal, o.paymentStatus, o.status]));
  const file = xlsx([
    { name: "Orders", rows: [HEAD, ...rows], widths: [18, 17, 11, 22, 18, 20, 13, 26, 44, 8] },
    { name: "Items sold", rows: [["Order No", "Date (India)", "Type", "Flavour", "Pack", "SKU", "Quantity", "Price", "Amount", "Payment status", "Order status"], ...lines], widths: [18, 17, 11, 22, 22, 24] },
  ]);
  return new Response(new Uint8Array(file), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${name}.xlsx"` } });
});
