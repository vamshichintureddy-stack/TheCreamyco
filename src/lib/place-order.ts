import "server-only";
import { Address, Order, Payment } from "./models";
import { quote, type TradePricing } from "./pricing";
import { getSettings } from "./settings";
import { HttpError } from "./http";
import type { SessionUser } from "./auth";
import { newOrderNo, orderAccessKey, confirmCodOrder } from "./orders";
import { razorpayStatus, rzp } from "./razorpay";
import type { z } from "zod";
import type { checkoutSchema } from "./validators";

type Input = z.output<typeof checkoutSchema>;
type Trade = TradePricing & { account: string; kind: string; businessName: string; gst?: string };

/**
 * Places a retail or wholesale order. Prices, stock, delivery and totals are all worked out here from
 * the database; nothing the browser sends about money is used.
 */
export async function placeOrder(d: Input, user: SessionUser | null, trade?: Trade) {
  const isCod = d.paymentMethod === "cod";
  const status = razorpayStatus();
  if (!isCod && !status.ready) throw new HttpError(503, status.reason);

  const q = await quote(d.items, d.address.pincode, d.couponCode || undefined, true, d.address.lat, d.address.lng, trade);
  if (!q.delivery || !q.delivery.serviceable) throw new HttpError(400, q.delivery?.message || "Delivery is not available for this address.", { delivery: q.delivery });

  const loc = q.delivery.location;
  const store = (await getSettings()).delivery.pricing;
  const mapsTarget =
    typeof d.address.lat === "number" && typeof d.address.lng === "number" ? `${d.address.lat},${d.address.lng}` : `${loc.lat},${loc.lng}`;

  const order = await Order.create({
    orderNo: newOrderNo(),
    user: user?.id,
    channel: trade ? "wholesale" : "retail",
    trade: trade && { account: trade.account, kind: trade.kind, businessName: trade.businessName, gst: trade.gst },
    customer: d.customer,
    address: d.address,
    instructions: d.instructions,
    items: q.items,
    subtotal: q.subtotal,
    discount: q.discount,
    couponCode: q.couponCode,
    deliveryFee: q.deliveryFee,
    handlingFee: q.handlingFee,
    deliveryGst: q.deliveryGst,
    charges: q.charges && {
      distanceKm: q.charges.distanceKm,
      freeKm: q.charges.freeKm,
      chargeableKm: q.charges.chargeableKm,
      perKm: q.charges.perKm,
      handlingLabel: q.charges.handlingLabel,
      gstPercent: q.charges.gstPercent,
      waived: q.charges.waived,
      capped: q.charges.capped,
    },
    tax: q.tax,
    total: q.total,
    zone: q.delivery.zone,
    deliveryLocation: {
      originHub: loc.originHub,
      originPincode: loc.originPincode,
      originLat: store.storeLat,
      originLng: store.storeLng,
      region: loc.region,
      area: loc.area,
      district: loc.district,
      distanceKm: loc.distanceKm,
      etaLabel: loc.etaLabel,
      etaMinutes: loc.etaMinutes,
      tierLabel: loc.tierLabel,
      aiAnalysis: loc.aiSummary,
      locationSource: loc.locationSource,
      mapsUrl: `https://www.google.com/maps/dir/${store.storeLat},${store.storeLng}/${mapsTarget}`,
    },
    whatsappOptIn: d.whatsappOptIn,
    paymentMethod: isCod ? "cod" : "online",
    paymentStatus: isCod ? "cod_pending" : "pending",
    history: [{ status: "Order Placed", at: new Date(), by: trade ? trade.kind : "customer", note: isCod ? "Cash on delivery" : undefined }],
  });

  const saveAddr = async () => {
    if (user && d.saveAddress) {
      const pinOrCoords = d.address.pincode ? { pincode: d.address.pincode } : { lat: d.address.lat, lng: d.address.lng };
      const exists = await Address.exists({ user: user.id, ...pinOrCoords, house: d.address.house, street: d.address.street });
      if (!exists) await Address.create({ ...d.address, user: user.id });
    }
  };
  const id = String(order._id);

  // Cash on delivery: hold the stock now and confirm the order without an online payment.
  if (isCod) {
    const r = await confirmCodOrder(order._id);
    if (!r.ok) throw new HttpError(409, "Some items just went out of stock. Please review your basket and try again.");
    await saveAddr();
    return { orderId: id, orderNo: order.orderNo, accessKey: orderAccessKey(id), cod: true as const };
  }

  // Razorpay order with the secret key (server only)
  const rp = await rzp().orders.create({
    amount: Math.round(q.total * 100),
    currency: "INR",
    receipt: order.orderNo,
    notes: { orderId: id, orderNo: order.orderNo },
  });
  order.razorpayOrderId = rp.id;
  await order.save();
  await Payment.create({ order: order._id, razorpayOrderId: rp.id, amount: Number(rp.amount), status: "created", source: "checkout_verify" });
  await saveAddr();

  return {
    orderId: id,
    orderNo: order.orderNo,
    accessKey: orderAccessKey(id),
    razorpay: { key: status.ready ? status.keyId : "", orderId: rp.id, amount: rp.amount, currency: "INR" },
    prefill: { name: d.customer.name, email: d.customer.email, contact: d.customer.mobile },
  };
}
