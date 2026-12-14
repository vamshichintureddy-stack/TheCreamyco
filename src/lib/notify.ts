import "server-only";
import { connectDB } from "./db";
import { Notification, Order, Product, StockAlert } from "./models";
import { getSettings } from "./settings";
import { SITE, inr } from "./site";
import { deliveryBillLines, type BillSource } from "./delivery-fee";
import { orderAccessKey } from "./orders";

type Doc = InstanceType<typeof Notification>;

/** Escapes text typed by customers before it is placed inside an HTML email. */
export const escHtml = (s: unknown) =>
  String(s ?? "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[c]!);

const waParam = (s: unknown) =>
  String(s ?? "-").replace(/[\n\t]+/g, " ").replace(/ {4,}/g, "   ").slice(0, 900) || "-";

const toIntl = (n: string) => {
  const d = n.replace(/\D/g, "");
  return d.length === 10 ? "91" + d : d;
};

/** Sends one queued notification. Status "sent" means the provider ACCEPTED it — not that it was delivered. */
async function dispatch(n: Doc) {
  n.attempts = (n.attempts ?? 0) + 1;
  try {
    if (n.channel === "email") {
      const key = process.env.EMAIL_PROVIDER_API_KEY;
      const from = process.env.EMAIL_FROM;
      if (!key || !from) {
        n.status = "skipped";
        n.error = "Email provider not configured";
      } else {
        const p = n.payload as { html: string; text?: string };
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from, to: [n.to], subject: n.subject, html: p.html, text: p.text }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j?.message || `Email provider error ${res.status}`);
        n.status = "sent";
        n.providerId = j.id;
        n.error = undefined;
      }
    } else {
      const token = process.env.WHATSAPP_ACCESS_TOKEN;
      const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
      if (!token || !phoneId) {
        n.status = "skipped";
        n.error = "WhatsApp provider not configured";
      } else {
        const p = n.payload as { params: string[]; buttonParam?: string };
        const components: unknown[] = [{ type: "body", parameters: p.params.map((t) => ({ type: "text", text: waParam(t) })) }];
        if (p.buttonParam) components.push({ type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: p.buttonParam }] });
        const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: toIntl(n.to!),
            type: "template",
            template: { name: n.template, language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" }, components },
          }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j?.error?.message || `WhatsApp error ${res.status}`);
        n.status = "sent";
        n.providerId = j?.messages?.[0]?.id;
        n.error = undefined;
      }
    }
  } catch (e) {
    n.status = "failed";
    n.error = (e as Error).message;
  }
  await n.save();
  return n;
}

export async function queueEmail(to: string, subject: string, html: string, order?: unknown) {
  await connectDB();
  const n = await Notification.create({ channel: "email", to, subject, template: "email", payload: { html, text: html.replace(/<[^>]+>/g, " ") }, order: order as never });
  return dispatch(n);
}

export async function queueWhatsApp(to: string, template: string, params: string[], order?: unknown, buttonParam?: string) {
  await connectDB();
  const n = await Notification.create({ channel: "whatsapp", to, template, payload: { params, buttonParam }, order: order as never });
  return dispatch(n);
}

export async function retryFailed(limit = 25) {
  await connectDB();
  const list = await Notification.find({ status: "failed", attempts: { $lt: 5 } }).sort({ updatedAt: 1 }).limit(limit);
  for (const n of list) await dispatch(n);
  return list.length;
}

export async function retryOne(id: string) {
  await connectDB();
  const n = await Notification.findById(id);
  if (n) await dispatch(n);
  return n;
}

// ---------- Email layout ----------
export function emailLayout(title: string, inner: string) {
  return `<!doctype html><html><body style="margin:0;background:#F4ECDD;font-family:Arial,Helvetica,sans-serif;color:#24123D">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
  <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden">
  <tr><td style="background:#3B0C6B;color:#F4ECDD;padding:24px 32px;font-family:Georgia,serif;font-size:22px;letter-spacing:2px">THE CREAMY CO</td></tr>
  <tr><td style="padding:32px"><h1 style="font-family:Georgia,serif;font-weight:normal;margin:0 0 16px">${title}</h1>${inner}</td></tr>
  <tr><td style="padding:20px 32px;background:#F4ECDD;font-size:12px;color:#8A5A3B">${SITE.addressLines.join(" ")}<br/>${SITE.phone} · ${SITE.phone2} · ${SITE.email}</td></tr>
  </table></td></tr></table></body></html>`;
}

type OrderLike = {
  _id: unknown;
  orderNo: string;
  customer?: { name?: string | null; email?: string | null; mobile?: string | null } | null;
  items: { name?: string | null; variantLabel?: string | null; qty?: number | null; lineTotal?: number | null }[];
  subtotal?: number | null;
  discount?: number | null;
  deliveryFee?: number | null;
  handlingFee?: number | null;
  deliveryGst?: number | null;
  charges?: BillSource["charges"];
  total?: number | null;
  razorpayPaymentId?: string | null;
  paymentMethod?: string | null;
  address?: Record<string, unknown> | null;
  zone?: { etaLabel?: string | null } | null;
  paidAt?: Date | null;
  createdAt?: Date;
  whatsappOptIn?: boolean | null;
  status?: string;
};

const itemsText = (o: OrderLike) => o.items.map((i) => `${i.name} (${i.variantLabel}) x${i.qty}`).join(", ");
const addrText = (o: OrderLike) => {
  const a = (o.address || {}) as Record<string, string>;
  return [a.house, a.street, a.area, a.city, a.district, a.state, a.pincode, a.landmark && `Landmark: ${a.landmark}`, a.lat && `Map: https://maps.google.com/?q=${a.lat},${a.lng}`].filter(Boolean).join(", ");
};
const when = (d?: Date | null) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }).format(d ? new Date(d) : new Date());

function itemsTable(o: OrderLike) {
  const rows = o.items
    .map((i) => `<tr><td style="padding:6px 0">${i.name} <span style="color:#8A5A3B">· ${i.variantLabel}</span> × ${i.qty}</td><td align="right">${inr(i.lineTotal ?? 0)}</td></tr>`)
    .join("");
  return `<table width="100%" style="font-size:14px;border-collapse:collapse">${rows}
  <tr><td style="border-top:1px solid #eee;padding-top:8px">Subtotal</td><td align="right" style="border-top:1px solid #eee;padding-top:8px">${inr(o.subtotal ?? 0)}</td></tr>
  ${o.discount ? `<tr><td>Discount</td><td align="right">− ${inr(o.discount)}</td></tr>` : ""}
  ${deliveryBillLines(o)
    .map((l) => `<tr><td>${l.label}${l.note ? `<br><span style="color:#8A5A3B;font-size:12px">${l.note}</span>` : ""}</td><td align="right">${l.free ? "Free" : inr(l.amount)}</td></tr>`)
    .join("")}
  <tr><td><b>Total paid</b></td><td align="right"><b>${inr(o.total ?? 0)}</b></td></tr></table>`;
}

/** Fired once, after a payment is verified server-side. */
export async function notifyPaidOrder(o: OrderLike) {
  const cod = o.paymentMethod === "cod";
  const payRef = cod ? `Cash on delivery (collect ${inr(o.total ?? 0)})` : o.razorpayPaymentId ?? "";
  const s = await getSettings();
  const admins = (process.env.ADMIN_WHATSAPP_NUMBERS || `91${SITE.phone},91${SITE.phone2}`).split(",").map((x) => x.trim()).filter(Boolean);
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || SITE.email;
  const params = [
    o.orderNo,
    o.customer?.name ?? "",
    o.customer?.mobile ?? "",
    itemsText(o),
    inr(o.subtotal ?? 0),
    inr((o.deliveryFee ?? 0) + (o.handlingFee ?? 0) + (o.deliveryGst ?? 0)),
    inr(o.total ?? 0),
    payRef,
    addrText(o),
    String((o.address as Record<string, string>)?.pincode || (o.address?.lat ? `${o.address.lat},${o.address.lng}` : "-")),
    o.zone?.etaLabel ?? "",
    when(o.paidAt ?? o.createdAt),
  ];
  const jobs: Promise<unknown>[] = [];
  if (s.notify.adminWhatsapp)
    for (const a of admins) jobs.push(queueWhatsApp(a, process.env.WHATSAPP_TEMPLATE_ADMIN_ORDER || "creamy_admin_new_order", params, o._id));
  if (s.notify.adminEmail)
    jobs.push(
      queueEmail(
        adminEmail,
        `${cod ? "New cash-on-delivery order" : "New paid order"} ${o.orderNo} — ${inr(o.total ?? 0)}`,
        emailLayout(
          cod ? "THE CREAMY CO — NEW CASH ON DELIVERY ORDER" : "THE CREAMY CO — NEW PAID ORDER",
          `<p><b>Order:</b> ${o.orderNo}<br/><b>Customer:</b> ${escHtml(o.customer?.name)} · ${escHtml(o.customer?.mobile)}<br/><b>Payment:</b> ${payRef}<br/><b>Address:</b> ${escHtml(addrText(o))}<br/><b>Estimate:</b> ${o.zone?.etaLabel}<br/><b>Time:</b> ${when(o.paidAt ?? o.createdAt)}</p>${itemsTable(o)}`
        ),
        o._id
      )
    );
  if (s.notify.customerEmail && o.customer?.email)
    jobs.push(
      queueEmail(
        o.customer.email,
        `Order confirmed — ${o.orderNo}`,
        emailLayout(
          "Thank you — your order is confirmed.",
          `<p>Hi ${escHtml(o.customer.name)}, ${cod ? `please keep <b>${inr(o.total ?? 0)}</b> ready to pay in cash when your order arrives` : `we've received your payment (ref ${o.razorpayPaymentId})`}. Estimated delivery: <b>${o.zone?.etaLabel}</b>.</p>${itemsTable(o)}
           <p style="margin-top:24px">${cod ? "" : `<a href="${SITE.url}/orders/${o._id}/invoice?k=${orderAccessKey(String(o._id))}" style="background:#3B0C6B;color:#F4ECDD;padding:12px 20px;border-radius:999px;text-decoration:none;margin-right:8px">Download your invoice</a>`}
           <a href="${SITE.url}/orders/${o._id}?k=${orderAccessKey(String(o._id))}" style="color:#3B0C6B;padding:12px 4px;text-decoration:underline">Track your order</a></p>`
        ),
        o._id
      )
    );
  if (s.notify.customerWhatsapp && o.whatsappOptIn && o.customer?.mobile)
    jobs.push(queueWhatsApp(o.customer.mobile, process.env.WHATSAPP_TEMPLATE_ORDER_STATUS || "creamy_order_status", [o.customer.name ?? "", o.orderNo, cod ? "Confirmed (cash on delivery)" : "Payment Confirmed"], o._id));
  await Promise.allSettled(jobs);
}

const CUSTOMER_STATUS_NOTIFY = new Set(["Order Accepted", "Preparing", "Out for Delivery", "Delivered", "Cancelled", "Refund Initiated", "Refunded"]);

export async function notifyStatus(orderId: string) {
  await connectDB();
  const o = (await Order.findById(orderId).lean()) as unknown as OrderLike | null;
  if (!o || !o.status || !CUSTOMER_STATUS_NOTIFY.has(o.status)) return;
  const s = await getSettings();
  const jobs: Promise<unknown>[] = [];
  if (s.notify.customerEmail && o.customer?.email)
    jobs.push(
      queueEmail(
        o.customer.email,
        `${o.status} — order ${o.orderNo}`,
        emailLayout(`Your order is now: ${o.status}`, `<p>Hi ${escHtml(o.customer.name)}, here's an update on order <b>${o.orderNo}</b>.</p>
        <p><a href="${SITE.url}/account/orders/${o._id}">View order status</a></p>`),
        o._id
      )
    );
  if (s.notify.customerWhatsapp && o.whatsappOptIn && o.customer?.mobile)
    jobs.push(queueWhatsApp(o.customer.mobile, process.env.WHATSAPP_TEMPLATE_ORDER_STATUS || "creamy_order_status", [o.customer.name ?? "", o.orderNo, o.status], o._id));
  if (["Refund Initiated", "Refunded"].includes(o.status) && s.notify.adminEmail)
    jobs.push(queueEmail(process.env.ADMIN_NOTIFY_EMAIL || SITE.email, `${o.status}: ${o.orderNo}`, emailLayout(o.status, `<p>Order ${o.orderNo} · ${inr(o.total ?? 0)}</p>`), o._id));
  await Promise.allSettled(jobs);
}

export async function notifyAdminText(subject: string, html: string) {
  const s = await getSettings();
  if (!s.notify.adminEmail) return;
  await queueEmail(process.env.ADMIN_NOTIFY_EMAIL || SITE.email, subject, emailLayout(subject, html)).catch(() => {});
}

/** Emails everyone waiting on a product once any of its sizes is back in stock. Safe to call after any stock change. */
export async function notifyBackInStock(productId: string) {
  await connectDB();
  const p = await Product.findById(productId).select("name slug status variants").lean();
  if (!p || p.status !== "active" || !p.variants.some((v) => v.active !== false && (v.stock ?? 0) > 0)) return 0;
  const waiting = await StockAlert.find({ product: productId, notifiedAt: null }).limit(500).lean();
  for (const a of waiting) {
    await queueEmail(
      a.email,
      `${p.name} is back in stock`,
      emailLayout(
        `Good news: ${p.name} is back.`,
        `<p>You asked us to tell you when <b>${p.name}</b> was available again. It's back in the freezer now, but stock can go quickly.</p>
         <p style="margin-top:24px"><a href="${SITE.url}/products/${p.slug}" style="background:#3B0C6B;color:#F4ECDD;padding:12px 20px;border-radius:999px;text-decoration:none">Order ${p.name}</a></p>`
      )
    ).catch((e) => console.error("[notify]", e));
    await StockAlert.updateOne({ _id: a._id }, { notifiedAt: new Date() });
  }
  return waiting.length;
}
