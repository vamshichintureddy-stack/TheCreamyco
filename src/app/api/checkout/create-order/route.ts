import { connectDB } from "@/lib/db";
import { Address, Order, Payment } from "@/lib/models";
import { quote } from "@/lib/pricing";
import { handle, ok, body, HttpError, clientIp } from "@/lib/http";
import { checkoutSchema } from "@/lib/validators";
import { getSessionUser } from "@/lib/auth";
import { newOrderNo, orderAccessKey, confirmCodOrder } from "@/lib/orders";
import { razorpayStatus, rzp } from "@/lib/razorpay";
import { rateLimit } from "@/lib/rate-limit";

export const POST = handle(async (req: Request) => {
  rateLimit(`co:${clientIp(req)}`, 10, 10 * 60_000);
  const d = await body(req, checkoutSchema);
  const isCod = d.paymentMethod === "cod";
  const status = razorpayStatus();
  if (!isCod && !status.ready) throw new HttpError(503, status.reason);
  await connectDB();
  const user = await getSessionUser();

  // 1–4: validate products, stock, delivery and compute the amount on the server.
  const q = await quote(d.items, d.address.pincode, d.couponCode || undefined, true, d.address.lat, d.address.lng);
  if (!q.delivery || !q.delivery.serviceable) throw new HttpError(400, q.delivery?.message || "Delivery is not available for this address.", { delivery: q.delivery });

  const loc = q.delivery.location;
  const mapsTarget =
    typeof d.address.lat === "number" && typeof d.address.lng === "number"
      ? `${d.address.lat},${d.address.lng}`
      : `${loc.lat},${loc.lng}`;

  // 5: pending order
  const order = await Order.create({
    orderNo: newOrderNo(),
    user: user?.id,
    customer: d.customer,
    address: d.address,
    instructions: d.instructions,
    items: q.items,
    subtotal: q.subtotal,
    discount: q.discount,
    couponCode: q.couponCode,
    deliveryFee: q.deliveryFee,
    tax: q.tax,
    total: q.total,
    zone: q.delivery.zone,
    deliveryLocation: {
      originHub: loc.originHub,
      originPincode: loc.originPincode,
      originLat: 17.5476,
      originLng: 78.4267,
      region: loc.region,
      area: loc.area,
      district: loc.district,
      distanceKm: loc.distanceKm,
      etaLabel: loc.etaLabel,
      etaMinutes: loc.etaMinutes,
      tierLabel: loc.tierLabel,
      aiAnalysis: loc.aiSummary,
      locationSource: loc.locationSource,
      mapsUrl: `https://www.google.com/maps/dir/17.5476,78.4267/${mapsTarget}`,
    },
    whatsappOptIn: d.whatsappOptIn,
    paymentMethod: isCod ? "cod" : "online",
    paymentStatus: isCod ? "cod_pending" : "pending",
    history: [{ status: "Order Placed", at: new Date(), by: "customer", note: isCod ? "Cash on delivery" : undefined }],
  });

  const saveAddr = async () => {
    if (user && d.saveAddress) {
      const pinOrCoords = d.address.pincode ? { pincode: d.address.pincode } : { lat: d.address.lat, lng: d.address.lng };
      const exists = await Address.exists({ user: user.id, ...pinOrCoords, house: d.address.house, street: d.address.street });
      if (!exists) await Address.create({ ...d.address, user: user.id });
    }
  };

  // Cash on delivery: hold the stock now and confirm the order without an online payment.
  if (isCod) {
    const r = await confirmCodOrder(order._id);
    if (!r.ok) throw new HttpError(409, "Some items just went out of stock. Please review your basket and try again.");
    await saveAddr();
    return ok({ orderId: String(order._id), orderNo: order.orderNo, accessKey: orderAccessKey(String(order._id)), cod: true });
  }

  // 6: Razorpay order with the secret key (server only)
  const rp = await rzp().orders.create({
    amount: Math.round(q.total * 100),
    currency: "INR",
    receipt: order.orderNo,
    notes: { orderId: String(order._id), orderNo: order.orderNo },
  });
  order.razorpayOrderId = rp.id;
  await order.save();
  await Payment.create({ order: order._id, razorpayOrderId: rp.id, amount: Number(rp.amount), status: "created", source: "checkout_verify" });

  await saveAddr();

  return ok({
    orderId: String(order._id),
    orderNo: order.orderNo,
    accessKey: orderAccessKey(String(order._id)),
    razorpay: { key: status.keyId, orderId: rp.id, amount: rp.amount, currency: "INR" },
    prefill: { name: d.customer.name, email: d.customer.email, contact: d.customer.mobile },
  });
});
