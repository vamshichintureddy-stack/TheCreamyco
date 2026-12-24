import { Types } from "mongoose";
import { Order, Product, TradeAccount, User, WholesalePrice } from "@/lib/models";
import { handle, ok, requireAdmin, HttpError, audit, body } from "@/lib/http";
import { ensureTradeUser, isWholesalePack, setPasswordLink } from "@/lib/trade";
import { emailLayout, escHtml, queueEmail } from "@/lib/notify";
import { SITE } from "@/lib/site";
import { plain } from "@/lib/db";
import type { ProductDTO } from "@/lib/types";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };
async function load(ctx: Ctx) {
  const { id } = await ctx.params;
  const a = Types.ObjectId.isValid(id) ? await TradeAccount.findById(id) : null;
  if (!a) throw new HttpError(404, "Application not found");
  return a;
}

export const GET = handle(async (_req: Request, ctx: Ctx) => {
  await requireAdmin("trade");
  const a = await load(ctx);
  const [products, prices, orders] = await Promise.all([
    Product.find({ status: { $ne: "archived" } }).sort({ order: 1 }).select("name flavour variants status").lean(),
    WholesalePrice.find({ account: a._id }).lean(),
    Order.find({ "trade.account": a._id }).sort({ createdAt: -1 }).limit(20).select("orderNo total status paymentStatus createdAt").lean(),
  ]);
  const map = new Map(prices.map((p) => [`${p.product}|${p.sku}`, p.price]));
  const packs = plain<ProductDTO[]>(products).flatMap((p) =>
    p.variants.filter(isWholesalePack).map((v) => ({ product: p._id, sku: v.sku, name: p.name, range: p.flavour, size: v.size || v.label, retail: v.price, stock: v.stock, price: map.get(`${p._id}|${v.sku}`) ?? null }))
  );
  return ok({ account: a, packs, orders });
});

const STATUS_FOR = { approve: "approved", reject: "rejected", request_info: "info_requested", suspend: "suspended", reactivate: "approved" } as const;

/** Decisions on an application, plus account options. */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const admin = await requireAdmin("trade");
  const a = await load(ctx);
  const d = await body(
    req,
    z.discriminatedUnion("action", [
      z.object({ action: z.enum(["approve", "reject", "request_info", "suspend", "reactivate"]), note: z.string().trim().max(1000).optional() }),
      z.object({ action: z.literal("login_link") }),
      z.object({ action: z.literal("options"), allowPayOnDelivery: z.boolean(), kind: z.enum(["retailer", "distributor"]), adminNotes: z.string().trim().max(4000) }),
    ])
  );

  if (d.action === "options") {
    a.allowPayOnDelivery = d.allowPayOnDelivery;
    a.adminNotes = d.adminNotes || undefined;
    if (d.kind !== a.kind) {
      a.kind = d.kind;
      if (a.user) await User.updateOne({ _id: a.user, role: { $in: ["retailer", "distributor"] } }, { role: d.kind, $inc: { tokenVersion: 1 } });
    }
    await a.save();
    await audit(admin, "update-options", "trade", String(a._id), { allowPayOnDelivery: d.allowPayOnDelivery, kind: d.kind }, req);
    return ok({ account: a });
  }

  if (d.action === "login_link") {
    if (a.status !== "approved" || !a.user) throw new HttpError(409, "Approve the application first.");
    if (!a.createdLogin) throw new HttpError(409, "They already had a shop account with this email, so they sign in with their own password. They can use \"Forgot password\" if needed.");
    const link = await setPasswordLink(a.user);
    await audit(admin, "create-login-link", "trade", String(a._id), undefined, req);
    return ok({ link });
  }

  const allowed: Record<string, string[]> = {
    approve: ["pending", "info_requested", "rejected"],
    reject: ["pending", "info_requested"],
    request_info: ["pending", "info_requested"],
    suspend: ["approved"],
    reactivate: ["suspended"],
  };
  if (!allowed[d.action].includes(a.status)) throw new HttpError(409, "This application has already moved on. Refresh the page.");
  if (d.action === "request_info" && !d.note) throw new HttpError(400, "Write what you need from the applicant.");

  let link: string | undefined;
  if (d.action === "approve") {
    const u = await ensureTradeUser({ _id: a._id, email: a.email, fullName: a.fullName, mobile: a.mobile, kind: a.kind });
    a.user = u.id;
    a.createdLogin = u.created;
    a.approvedAt = new Date();
    if (u.created) link = await setPasswordLink(u.id);
  }
  // Going on hold signs them out everywhere. Their shop orders stay in their account.
  if (d.action === "suspend" && a.user) await User.updateOne({ _id: a.user }, { $inc: { tokenVersion: 1 } });
  a.status = STATUS_FOR[d.action];
  a.infoRequest = d.action === "request_info" ? d.note : undefined;
  a.history.push({ status: a.status, at: new Date(), by: admin.email, note: d.note });
  await a.save();
  await audit(admin, d.action, "trade", String(a._id), { applicationId: a.applicationId }, req);

  const name = escHtml(a.fullName);
  const button = (href: string, label: string) => `<p style="margin-top:24px"><a href="${href}" style="background:#3a1285;color:#fbf8ff;padding:12px 20px;border-radius:999px;text-decoration:none">${label}</a></p>`;
  const mail: Partial<Record<typeof d.action, [string, string]>> = {
    approve: ["Your application is approved", `<p>Hi ${name}, welcome aboard. <b>${escHtml(a.businessName)}</b> is approved as a ${a.kind}.</p>${link ? `<p>Choose your password to open your account. The link works for 7 days.</p>${button(link, "Choose my password")}` : `<p>Sign in with the email and password you already use on our website.</p>${button(`${SITE.url}/trade/login`, "Sign in")}`}`],
    reject: ["About your application", `<p>Hi ${name}, thank you for your interest. We can't take your application forward right now.</p>${d.note ? `<p>${escHtml(d.note)}</p>` : ""}<p>You're welcome to call us on ${SITE.phone}.</p>`],
    request_info: ["We need a little more information", `<p>Hi ${name}, before we decide on application <b>${a.applicationId}</b> we need:</p><p><b>${escHtml(d.note)}</b></p>${button(`${SITE.url}/application-status?id=${a.applicationId}`, "Reply here")}`],
  };
  const m = mail[d.action];
  const sent = m ? (await queueEmail(a.email, `${m[0]}, ${a.applicationId}`, emailLayout(m[0], m[1])).catch(() => null))?.status === "sent" : undefined;
  return ok({ account: a, link, emailSent: sent });
});

/** Saves this account's own wholesale prices. A blank price means "Request price". */
export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const admin = await requireAdmin("trade");
  const a = await load(ctx);
  const { prices } = await body(req, z.object({ prices: z.array(z.object({ product: z.string().length(24), sku: z.string().min(1).max(60), price: z.number().min(1, "Prices must be at least ₹1").max(1_000_000).nullable() })).max(500) }));
  const before = new Map((await WholesalePrice.find({ account: a._id }).lean()).map((p) => [`${p.product}|${p.sku}`, p.price]));
  const changes = prices.filter((p) => (before.get(`${p.product}|${p.sku}`) ?? null) !== p.price);
  if (changes.length) {
    await WholesalePrice.bulkWrite(
      changes.map((p) => {
        const filter = { account: a._id, product: new Types.ObjectId(p.product), sku: p.sku };
        return p.price === null ? { deleteOne: { filter } } : { updateOne: { filter, update: { $set: { price: p.price, by: new Types.ObjectId(admin.id) } }, upsert: true } };
      })
    );
    await audit(admin, "set-wholesale-prices", "trade", String(a._id), { applicationId: a.applicationId, changes: changes.map((c) => ({ sku: c.sku, from: before.get(`${c.product}|${c.sku}`) ?? null, to: c.price })) }, req);
  }
  return ok({ ok: true, changed: changes.length });
});
