import "server-only";
import { Types } from "mongoose";
import { connectDB } from "./db";
import { Coupon, Order, Payment, Product, StockMovement, type OrderStatus } from "./models";
import { assignInvoiceNo } from "./invoice";
import { notifyAdminText, notifyPaidOrder, notifyStatus } from "./notify";

export function newOrderNo() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `TCC-${ymd}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

/** Atomically deducts stock for each line. Rolls back on any failure. */
async function deductStock(orderId: Types.ObjectId, items: { product?: Types.ObjectId | null; sku?: string | null; qty?: number | null }[]) {
  const done: typeof items = [];
  for (const it of items) {
    const r = await Product.findOneAndUpdate(
      { _id: it.product, variants: { $elemMatch: { sku: it.sku, stock: { $gte: it.qty } } } },
      { $inc: { "variants.$.stock": -(it.qty ?? 0), soldCount: it.qty ?? 0 } },
      { new: true }
    );
    if (!r) {
      for (const d of done)
        await Product.updateOne({ _id: d.product, "variants.sku": d.sku }, { $inc: { "variants.$.stock": d.qty ?? 0, soldCount: -(d.qty ?? 0) } });
      return false;
    }
    const v = r.variants.find((x) => x.sku === it.sku);
    await StockMovement.create({ product: it.product, sku: it.sku, change: -(it.qty ?? 0), reason: "order", order: orderId, balanceAfter: v?.stock });
    if (v && (v.stock ?? 0) <= (v.lowStockThreshold ?? 5))
      notifyAdminText(`Low stock: ${r.name} (${v.label})`, `<p>Only <b>${v.stock}</b> left of ${r.name} — ${v.label} (SKU ${v.sku}).</p>`);
    done.push(it);
  }
  return true;
}

export async function restoreStock(orderId: string, by?: string) {
  const o = await Order.findOneAndUpdate({ _id: orderId, stockDeducted: true }, { stockDeducted: false }, { new: true });
  if (!o) return false;
  for (const it of o.items) {
    const r = await Product.findOneAndUpdate(
      { _id: it.product, "variants.sku": it.sku },
      { $inc: { "variants.$.stock": it.qty ?? 0, soldCount: -(it.qty ?? 0) } },
      { new: true }
    );
    const v = r?.variants.find((x) => x.sku === it.sku);
    await StockMovement.create({ product: it.product, sku: it.sku, change: it.qty, reason: "cancellation", order: o._id, by, balanceAfter: v?.stock });
  }
  return true;
}

/**
 * Idempotent: only the first caller (checkout verify OR webhook) transitions pending → paid.
 * Amount must match the server-calculated total.
 */
export async function markOrderPaid(args: { razorpayOrderId: string; paymentId: string; amountPaise: number; method?: string; source: "checkout_verify" | "webhook"; raw?: unknown }) {
  await connectDB();
  const existing = await Order.findOne({ razorpayOrderId: args.razorpayOrderId });
  if (!existing) return { ok: false as const, reason: "order_not_found" };
  if (Math.round((existing.total ?? 0) * 100) !== args.amountPaise) {
    await Payment.create({ order: existing._id, razorpayOrderId: args.razorpayOrderId, razorpayPaymentId: args.paymentId, amount: args.amountPaise, status: "amount_mismatch", source: args.source, raw: args.raw });
    notifyAdminText(`Payment amount mismatch on ${existing.orderNo}`, `<p>Expected ${existing.total}, received ${args.amountPaise / 100}. Please review.</p>`);
    return { ok: false as const, reason: "amount_mismatch" };
  }
  const now = new Date();
  const o = await Order.findOneAndUpdate(
    { _id: existing._id, paymentStatus: { $in: ["pending", "failed"] } },
    {
      paymentStatus: "paid",
      status: "Payment Confirmed",
      razorpayPaymentId: args.paymentId,
      paidAt: now,
      $push: { history: { status: "Payment Confirmed", at: now, by: args.source } },
    },
    { new: true }
  );
  await Payment.updateOne(
    { razorpayPaymentId: args.paymentId, source: args.source },
    { $setOnInsert: { order: existing._id, razorpayOrderId: args.razorpayOrderId, amount: args.amountPaise, status: "captured", method: args.method, raw: args.raw } },
    { upsert: true }
  );
  if (!o) return { ok: true as const, order: existing, alreadyProcessed: true };

  const stockOk = await deductStock(o._id, o.items);
  if (stockOk) {
    o.stockDeducted = true;
  } else {
    o.stockIssue = true;
    notifyAdminText(`Stock issue on paid order ${o.orderNo}`, `<p>Payment was received but stock ran out before confirmation. Please contact the customer and refund if needed.</p>`);
  }
  await o.save();
  await assignInvoiceNo(o._id);
  if (o.couponCode) await Coupon.updateOne({ code: o.couponCode }, { $inc: { used: 1 } });
  await notifyPaidOrder(o.toObject() as never).catch((e) => console.error("[notify]", e));
  return { ok: true as const, order: o, alreadyProcessed: false };
}

export async function markOrderFailed(razorpayOrderId: string, reason?: string) {
  await connectDB();
  const now = new Date();
  await Order.updateOne(
    { razorpayOrderId, paymentStatus: "pending" },
    { paymentStatus: "failed", status: "Payment Failed", $push: { history: { status: "Payment Failed", at: now, by: "system", note: reason } } }
  );
}

export const STATUS_FLOW: OrderStatus[] = ["Order Placed", "Payment Confirmed", "Order Accepted", "Preparing", "Ready for Dispatch", "Out for Delivery", "Delivered"];

export async function setOrderStatus(orderId: string, status: OrderStatus, by: string, note?: string) {
  const o = await Order.findById(orderId);
  if (!o) throw new Error("Order not found");
  const fulfilment = STATUS_FLOW.slice(2);
  const cod = o.paymentMethod === "cod";
  if (fulfilment.includes(status) && o.paymentStatus !== "paid" && !(cod && o.paymentStatus === "cod_pending"))
    throw new Error("Only paid or cash-on-delivery orders can move into fulfilment.");
  o.status = status;
  o.history.push({ status, at: new Date(), by, note });
  // Cash on delivery: delivering the order means the cash was collected.
  if (cod && status === "Delivered" && o.paymentStatus === "cod_pending") {
    o.paymentStatus = "paid";
    o.paidAt = new Date();
    o.history.push({ status: "Cash collected", at: new Date(), by, note: "Cash on delivery" });
  }
  await o.save();
  if (status === "Cancelled") await restoreStock(orderId, undefined);
  notifyStatus(orderId).catch((e) => console.error("[notify]", e));
  return o;
}

/** Customers may cancel until the kitchen starts preparing. */
export const CUSTOMER_CANCELLABLE: string[] = ["Order Placed", "Payment Confirmed", "Payment Failed"];

import crypto from "crypto";
/** Lets a guest open their own order page without an account. */
export function orderAccessKey(orderId: string) {
  const sec = process.env.NEXTAUTH_SECRET;
  if (!sec || sec.length < 32) throw new Error("NEXTAUTH_SECRET must be configured");
  return crypto.createHmac("sha256", sec).update(`order:${orderId}`).digest("hex").slice(0, 32);
}

/**
 * Cash on delivery: the order is confirmed straight away (no online payment),
 * stock is held now, and the cash is marked as received when the order is delivered.
 */
export async function confirmCodOrder(orderId: Types.ObjectId) {
  const o = await Order.findById(orderId);
  if (!o) throw new Error("Order not found");
  const stockOk = await deductStock(o._id, o.items);
  if (!stockOk) {
    await Order.deleteOne({ _id: o._id });
    return { ok: false as const };
  }
  o.stockDeducted = true;
  await o.save();
  await assignInvoiceNo(o._id);
  if (o.couponCode) await Coupon.updateOne({ code: o.couponCode }, { $inc: { used: 1 } });
  await notifyPaidOrder(o.toObject() as never).catch((e) => console.error("[notify]", e));
  return { ok: true as const, order: o };
}
