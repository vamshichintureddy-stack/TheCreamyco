import { Types } from "mongoose";
import { Coupon, Product } from "./models";
import { checkDelivery } from "./delivery";
import { getSettings } from "./settings";
import { HttpError } from "./http";
import { computeDeliveryCharges, type DeliveryCharges } from "./delivery-fee";

export type CartLine = { productId: string; sku: string; qty: number };

/** Wholesale orders: this account's own prices, keyed "productId|sku". Packs without a price can't be ordered. */
export type TradePricing = { prices: Map<string, number>; minUnits: number };

/** Recalculates everything from the database. The client's prices are never used. */
export async function quote(lines: CartLine[], pincode?: string, couponCode?: string, forOrder = false, lat?: number, lng?: number, trade?: TradePricing) {
  if (!lines.length) throw new HttpError(400, "Your cart is empty.");
  if (lines.some((l) => !Types.ObjectId.isValid(l.productId)))
    throw new HttpError(409, "Your cart has preview items from before the shop was connected. Please remove them and add the products again.");
  const ids = [...new Set(lines.map((l) => l.productId))];
  const products = await Product.find({ _id: { $in: ids }, status: "active" }).lean();
  const items = lines.map((l) => {
    const p = products.find((x) => String(x._id) === l.productId);
    const v = p?.variants.find((x) => x.sku === l.sku && x.active !== false);
    if (!p || !v) throw new HttpError(409, "An item in your cart is no longer available. Please review your cart.");
    if (forOrder && p.isPlaceholder) throw new HttpError(409, `${p.name} is a sample listing — online ordering opens once THE CREAMY CO publishes real prices.`);
    const qty = Math.max(1, Math.floor(Number(l.qty) || 1));
    if (qty > (v.stock ?? 0))
      throw new HttpError(409, `Only ${v.stock ?? 0} left of ${p.name} (${v.label}).`, { sku: v.sku, available: v.stock ?? 0 });
    const own = trade?.prices.get(`${l.productId}|${v.sku}`);
    if (trade && !own) throw new HttpError(409, `${p.name} (${v.label}) doesn't have a wholesale price for your account yet. Please request one.`);
    const price = own ?? v.price;
    return { product: p._id, name: p.name, sku: v.sku, variantLabel: v.label, price, qty, lineTotal: price * qty };
  });
  if (trade && forOrder) {
    const units = items.reduce((n, i) => n + i.qty, 0);
    if (units < trade.minUnits) throw new HttpError(400, `The minimum wholesale order is ${trade.minUnits} cartons. You have ${units}.`);
  }
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);

  let discount = 0;
  let appliedCoupon: string | undefined;
  if (couponCode && !trade) {
    const c = await Coupon.findOne({ code: couponCode.toUpperCase().trim(), active: true }).lean();
    const now = new Date();
    if (!c) throw new HttpError(400, "This discount code isn't valid.");
    if ((c.startsAt && c.startsAt > now) || (c.endsAt && c.endsAt < now)) throw new HttpError(400, "This discount code has expired.");
    if (c.usageLimit && (c.used ?? 0) >= c.usageLimit) throw new HttpError(400, "This discount code has reached its limit.");
    if (subtotal < (c.minOrder ?? 0)) throw new HttpError(400, `This code needs a minimum order of ₹${c.minOrder}.`);
    discount = c.type === "flat" ? c.value : Math.round((subtotal * c.value) / 100);
    if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
    discount = Math.min(discount, subtotal);
    appliedCoupon = c.code;
  }

  let delivery = null as Awaited<ReturnType<typeof checkDelivery>> | null;
  let deliveryFee = 0;
  let charges: DeliveryCharges | undefined;
  let minOrderWarning: string | undefined;
  if (pincode || (typeof lat === "number" && typeof lng === "number")) {
    delivery = await checkDelivery(pincode || "", { lat, lng });
    if (delivery.serviceable) {
      const afterDiscount = subtotal - discount;
      if (afterDiscount < delivery.minOrder) {
        minOrderWarning = `Minimum order for your area is ₹${delivery.minOrder}.`;
        if (forOrder) throw new HttpError(400, minOrderWarning);
      }
      if (delivery.pricing) {
        // Distance-based: free within the free radius, then a per-km fee, plus GST on the fee.
        charges = computeDeliveryCharges(delivery.location.distanceKm, delivery.pricing, afterDiscount);
        deliveryFee = charges.deliveryFee;
      } else {
        deliveryFee = delivery.freeAbove && afterDiscount >= delivery.freeAbove ? 0 : delivery.fee;
      }
    }
  }
  const settings = await getSettings();
  const handlingFee = charges?.handlingFee ?? 0;
  const deliveryGst = charges?.gst ?? 0;
  // Item prices are tax-inclusive: if a tax % is configured it's shown as the included portion of the goods.
  // Delivery GST is charged on top of the delivery and handling fees.
  const goods = subtotal - discount;
  const legacyBase = charges ? goods : goods + deliveryFee;
  const tax = settings.taxPercent ? Math.round((legacyBase * settings.taxPercent) / (100 + settings.taxPercent)) : 0;
  const total = goods + deliveryFee + handlingFee + deliveryGst;
  return { items, subtotal, discount, couponCode: appliedCoupon, deliveryFee, handlingFee, deliveryGst, charges, tax, total, delivery, minOrderWarning };
}
