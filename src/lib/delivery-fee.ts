// Client-safe: distance-based delivery charges, used by the server quote and by every page that shows the bill.

export type DeliveryPricing = {
  /** Charge by distance from the store. When off, the old flat zone fee applies. */
  enabled: boolean;
  /** Where deliveries leave from. Distances are measured from here. */
  storeName: string;
  storeLat: number;
  storeLng: number;
  /** Deliveries up to this distance are free. */
  freeKm: number;
  /** Rupees for each km beyond freeKm (part km counts as a full km). */
  perKm: number;
  /** Highest delivery fee before GST (0 = no cap). */
  maxFee: number;
  /** Item value (after discount) at which delivery becomes free whatever the distance (0 = never). */
  freeAbove: number;
  /** Optional flat fee on every order, e.g. packaging for frozen goods (0 = off). */
  handlingFee: number;
  handlingLabel: string;
  /** GST charged on the delivery and handling fees. */
  gstPercent: number;
};

export const DEFAULT_PRICING: DeliveryPricing = {
  enabled: true,
  storeName: "Bahadurpally, Hyderabad",
  storeLat: 17.5476,
  storeLng: 78.4267,
  freeKm: 5,
  perKm: 8,
  maxFee: 0,
  freeAbove: 0,
  handlingFee: 0,
  handlingLabel: "Packaging & handling",
  gstPercent: 18,
};

export type DeliveryCharges = {
  distanceKm: number;
  freeKm: number;
  chargeableKm: number;
  perKm: number;
  /** Delivery fee before GST. */
  deliveryFee: number;
  handlingFee: number;
  handlingLabel: string;
  gstPercent: number;
  /** GST on deliveryFee + handlingFee. */
  gst: number;
  /** deliveryFee + handlingFee + gst. */
  total: number;
  /** Fee waived because the order is over freeAbove. */
  waived: boolean;
  capped: boolean;
};

const rupees = (n: number) => Math.round(Math.max(0, n));

export function computeDeliveryCharges(distanceKm: number, p: DeliveryPricing, itemValue: number): DeliveryCharges {
  const km = Math.max(0, Number(distanceKm) || 0);
  const chargeableKm = Math.max(0, Math.ceil(km - p.freeKm - 1e-9));
  let fee = chargeableKm * p.perKm;
  const capped = p.maxFee > 0 && fee > p.maxFee;
  if (capped) fee = p.maxFee;
  const waived = fee > 0 && p.freeAbove > 0 && itemValue >= p.freeAbove;
  if (waived) fee = 0;
  const deliveryFee = rupees(fee);
  const handlingFee = rupees(p.handlingFee);
  const gst = rupees(((deliveryFee + handlingFee) * p.gstPercent) / 100);
  return {
    distanceKm: km,
    freeKm: p.freeKm,
    chargeableKm,
    perKm: p.perKm,
    deliveryFee,
    handlingFee,
    handlingLabel: p.handlingLabel || DEFAULT_PRICING.handlingLabel,
    gstPercent: p.gstPercent,
    gst,
    total: deliveryFee + handlingFee + gst,
    waived,
    capped,
  };
}

/** Plain-language line under the delivery fee, e.g. "12.4 km · 8 km × ₹8 beyond the free 5 km". */
export function deliveryNote(c: Pick<DeliveryCharges, "distanceKm" | "freeKm" | "chargeableKm" | "perKm" | "waived" | "capped">) {
  const dist = `${Number(c.distanceKm.toFixed(1))} km`;
  if (c.waived) return `${dist} · free on this order value`;
  if (!c.chargeableKm) return `${dist} · free within ${c.freeKm} km`;
  return `${dist} · ${c.chargeableKm} km × ₹${c.perKm} beyond the free ${c.freeKm} km${c.capped ? " (capped)" : ""}`;
}

export type BillSource = {
  deliveryFee?: number | null;
  handlingFee?: number | null;
  deliveryGst?: number | null;
  charges?: Partial<DeliveryCharges> | null;
};

export type BillLine = { key: string; label: string; note?: string; amount: number; free?: boolean };

/** The delivery part of a bill, for a quote or a saved order. Orders placed before distance pricing get one "Delivery" line. */
export function deliveryBillLines(o: BillSource): BillLine[] {
  const fee = o.deliveryFee ?? 0;
  const c = o.charges;
  if (!c || typeof c.distanceKm !== "number") return [{ key: "delivery", label: "Delivery", amount: fee, free: !fee }];
  const lines: BillLine[] = [
    {
      key: "delivery",
      label: "Delivery fee",
      note: deliveryNote({ distanceKm: c.distanceKm, freeKm: c.freeKm ?? 0, chargeableKm: c.chargeableKm ?? 0, perKm: c.perKm ?? 0, waived: !!c.waived, capped: !!c.capped }),
      amount: fee,
      free: !fee,
    },
  ];
  if (o.handlingFee) lines.push({ key: "handling", label: c.handlingLabel || DEFAULT_PRICING.handlingLabel, amount: o.handlingFee });
  if (o.deliveryGst) lines.push({ key: "gst", label: `GST on delivery${o.handlingFee ? " & handling" : ""} (${c.gstPercent ?? 0}%)`, amount: o.deliveryGst });
  return lines;
}
