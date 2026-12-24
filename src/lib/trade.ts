import "server-only";
import crypto from "crypto";
import { Types } from "mongoose";
import { connectDB, plain, safeQuery } from "./db";
import { Product, TradeAccount, User, WholesalePrice } from "./models";
import { getSessionUser, hashPassword, randomToken, sha256, ADMIN_ROLES } from "./auth";
import { HttpError } from "./http";
import { getSettings } from "./settings";
import { BOX_4L, isBulk } from "./cup-photos";
import { sampleDTOs } from "./queries";
import { SITE } from "./site";
import type { ProductDTO, Variant } from "./types";
import type { TradeItem } from "./trade-shared";

export type TradeAccountDTO = {
  _id: string; applicationId: string; kind: "retailer" | "distributor"; status: string; fullName: string; businessName: string; mobile: string; email: string;
  city: string; area: string; pincode: string; businessType: string; expectedMonthly: string; gst?: string; address: string; message?: string; user?: string;
  allowPayOnDelivery: boolean; infoRequest?: string; replies: { text: string; at: string }[]; adminNotes?: string; createdLogin?: boolean; approvedAt?: string; createdAt: string;
  history: { status: string; at: string; by?: string; note?: string }[];
};

/** Unguessable, easy to read out on the phone: TCD-7K3QF9XM (no 0/O or 1/I). */
export function newApplicationId(kind: string) {
  const abc = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const rand = Array.from(crypto.randomBytes(8), (b) => abc[b % 32]).join("");
  return `${kind === "distributor" ? "TCD" : "TCR"}-${rand}`;
}

/** The approved trade account of the signed-in user, or null. Always looked up by the session's own user id. */
export async function getTradeSession() {
  const user = await getSessionUser();
  if (!user) return null;
  await connectDB();
  const account = plain<TradeAccountDTO | null>(await TradeAccount.findOne({ user: user.id, status: "approved" }).select("-adminNotes").lean());
  return account ? { user, account } : null;
}

export async function requireTrade() {
  const s = await getTradeSession();
  if (!s) throw new HttpError(403, "This area is for approved retailers and distributors.");
  return s;
}

export async function tradePrices(accountId: string) {
  const rows = await WholesalePrice.find({ account: accountId }).lean();
  return new Map(rows.map((r) => [`${r.product}|${r.sku}`, r.price]));
}

export async function tradePricing(accountId: string) {
  return { prices: await tradePrices(accountId), minUnits: (await getSettings()).wholesale.minUnits };
}

export const isWholesalePack = (v: Variant) => v.active !== false && (v.wholesale ?? isBulk(`${v.label} ${v.size ?? ""}`));

/** Every pack sold in the wholesale section. Pass an account id to include that account's own prices. */
export async function wholesaleItems(accountId?: string): Promise<TradeItem[]> {
  const list = await safeQuery(async () => plain<ProductDTO[]>(await Product.find({ status: "active", isPlaceholder: { $ne: true } }).sort({ order: 1, createdAt: -1 }).lean()), null as ProductDTO[] | null);
  const prices = accountId ? await tradePrices(accountId) : new Map<string, number>();
  return (list ?? sampleDTOs()).flatMap((p) =>
    p.variants.filter(isWholesalePack).map((v) => ({
      productId: p._id,
      sku: v.sku,
      name: p.name,
      slug: p.slug,
      range: p.flavour,
      accent: p.accent,
      description: p.shortDescription,
      size: v.size || "4 litres",
      label: v.label,
      image: v.image || BOX_4L,
      price: prices.get(`${p._id}|${v.sku}`),
      retail: v.price,
      stock: v.stock,
      lowStockThreshold: v.lowStockThreshold ?? 5,
    }))
  );
}

/** One-time link that lets an approved applicant choose their password. Valid for 7 days.
 * Only for logins we created on approval: someone else's existing shop account must never be handed over by email address alone. */
export async function setPasswordLink(userId: unknown) {
  const u = await User.findById(userId);
  if (!u) throw new HttpError(404, "The login for this account no longer exists.");
  const token = randomToken();
  u.resetToken = sha256(token);
  u.resetTokenExpires = new Date(Date.now() + 7 * 86400_000);
  await u.save();
  return `${SITE.url}/reset-password?token=${token}&email=${encodeURIComponent(u.email)}&trade=1`;
}

/** Gives an approved applicant a login. An existing shop customer keeps the same account; staff accounts are never touched. */
export async function ensureTradeUser(a: { _id: Types.ObjectId; email: string; fullName: string; mobile: string; kind: "retailer" | "distributor" }) {
  const existing = await User.findOne({ email: a.email });
  if (existing) {
    if (ADMIN_ROLES.includes(existing.role as never)) throw new HttpError(409, "This email belongs to a staff login. Ask the applicant for a different email.");
    const other = await TradeAccount.exists({ user: existing._id, _id: { $ne: a._id }, status: { $in: ["approved", "suspended"] } });
    if (other) throw new HttpError(409, "This email already has another trade account.");
    existing.role = a.kind;
    existing.active = true;
    // The new role only applies after a fresh sign-in.
    existing.tokenVersion = (existing.tokenVersion ?? 0) + 1;
    await existing.save();
    return { id: existing._id, created: false };
  }
  const u = await User.create({ name: a.fullName, email: a.email, mobile: a.mobile, passwordHash: await hashPassword(randomToken()), role: a.kind as "retailer" });
  return { id: u._id, created: true };
}
