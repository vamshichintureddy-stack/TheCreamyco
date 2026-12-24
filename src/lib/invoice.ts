import "server-only";
import { Types } from "mongoose";
import { connectDB, safeQuery } from "./db";
import { AdminSettings, Counter, Order } from "./models";
import { COMPLIANCE } from "./compliance";

/** Seller, bank and terms wording on invoices. Kept apart from the public settings so bank details stay off web pages. */
export type InvoiceDetails = { legalName: string; business: string; location: string; bankName: string; accountName: string; accountNo: string; branch: string; ifsc: string; upi: string; terms: string };

/** From the owner's sample invoice. Admin > Settings > Invoice overrides any of these. */
export const INVOICE_DEFAULTS: InvoiceDetails = {
  legalName: COMPLIANCE.legalName.toUpperCase(),
  business: "Ice Cream Manufacturing and Wholesale Supply",
  location: "Hyderabad, Telangana",
  bankName: "CANARA BANK",
  accountName: "CHINNAPAPAIAH GARI VAMSHI",
  accountNo: "110332279688",
  branch: "DUBBAK BRANCH",
  ifsc: "CNRB0008239",
  upi: "7661877813@ibl",
  terms: "Goods once sold will not be taken back.\nPayment to be made within 2 days from the date of invoice.\nInterest @ 18% p.a. will be charged for delayed payments.",
};

export async function getInvoiceDetails(): Promise<InvoiceDetails> {
  const doc = await safeQuery(async () => (await AdminSettings.findOne({ key: "main" }).select("invoice").lean()) as { invoice?: Partial<InvoiceDetails> } | null, null);
  const out = { ...INVOICE_DEFAULTS };
  for (const k of Object.keys(out) as (keyof InvoiceDetails)[]) if (doc?.invoice?.[k]) out[k] = String(doc.invoice[k]);
  return out;
}

/** Indian financial year (April to March) in India time: "2026/27". */
export function financialYear(d: Date) {
  const ist = new Date(d.getTime() + 5.5 * 3600_000);
  const y = ist.getUTCMonth() >= 3 ? ist.getUTCFullYear() : ist.getUTCFullYear() - 1;
  return `${y}/${String((y + 1) % 100).padStart(2, "0")}`;
}

/**
 * Gives an order the next number in the website's own series, e.g. CRM/2026/27-W01.
 * The W keeps it from ever clashing with invoices the owner writes by hand (CRM/2026/27-03).
 * Never throws: a numbering problem must not undo a payment.
 */
export async function assignInvoiceNo(orderId: Types.ObjectId | string) {
  try {
    await connectDB();
    if (await Order.exists({ _id: orderId, invoiceNo: { $exists: true } })) return;
    const fy = financialYear(new Date());
    const c = await Counter.findOneAndUpdate({ _id: `invoice:${fy}` }, { $inc: { seq: 1 } }, { new: true, upsert: true });
    await Order.updateOne({ _id: orderId, invoiceNo: { $exists: false } }, { invoiceNo: `CRM/${fy}-W${String(c.seq).padStart(2, "0")}` });
  } catch (e) {
    console.error("[invoice-no]", e);
  }
}
