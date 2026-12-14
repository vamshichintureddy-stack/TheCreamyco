import { connectDB } from "./db";
import { DeliveryZone } from "./models";
import { getSettings } from "./settings";
import { SITE } from "./site";
import { computeDeliveryCharges, type DeliveryPricing } from "./delivery-fee";
import {
  analyzeCoordinatesLocation,
  analyzeTelanganaLocation,
  isCoordsInTelangana,
  isTelanganaPin,
  reverseGeocodeCoords,
  roadDistanceFromHub,
  roadDistanceKm,
  etaForDistance,
  ORIGIN_HUB,
  type LocationAnalysis,
  type ReverseGeoResult,
} from "./telangana-pins";

export type DeliveryLocationInfo = LocationAnalysis & {
  outsideHours?: boolean;
  hoursNote?: string;
};

export type DeliveryCheck =
  | {
      serviceable: true;
      zone: { code: string; name: string; etaLabel: string };
      /** Delivery fee before GST for this distance (order-value waiver not applied). */
      fee: number;
      freeAbove: number;
      minOrder: number;
      location: DeliveryLocationInfo;
      /** Present when distance-based pricing is on. */
      pricing?: DeliveryPricing;
    }
  | {
      serviceable: false;
      reason: "invalid" | "outside_telangana" | "paused" | "not_accepting";
      message: string;
      contacts?: string[];
      detected?: { lat: number; lng: number; place?: string; distanceKm?: number };
    };

function istNowHHMM() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

/** Server-side delivery validation. Supports GPS (lat/lng) directly as well as PIN fallback. */
export async function checkDelivery(
  pincodeRaw: string,
  opts: { ignoreHours?: boolean; lat?: number; lng?: number; geo?: ReverseGeoResult } = {}
): Promise<DeliveryCheck> {
  const pincode = String(pincodeRaw || "").trim();
  const contacts = [SITE.phone, SITE.phone2];
  const hasCoords =
    typeof opts.lat === "number" &&
    typeof opts.lng === "number" &&
    Number.isFinite(opts.lat) &&
    Number.isFinite(opts.lng) &&
    opts.lat >= -90 &&
    opts.lat <= 90 &&
    opts.lng >= -180 &&
    opts.lng <= 180;

  if (!hasCoords && !/^[1-9]\d{5}$/.test(pincode)) {
    return { serviceable: false, reason: "invalid", message: "Please share your current location or enter valid coordinates." };
  }

  let geo: ReverseGeoResult | undefined = opts.geo;
  if (hasCoords) {
    geo = geo ?? (await reverseGeocodeCoords(opts.lat!, opts.lng!));
    if (!isCoordsInTelangana(opts.lat!, opts.lng!, geo)) {
      const place = [geo.area, geo.city, geo.district, geo.state].filter((v, i, arr) => !!v && arr.indexOf(v) === i).join(", ");
      return {
        serviceable: false,
        reason: "outside_telangana",
        message: SITE.outOfZoneMessage,
        contacts,
        detected: {
          lat: Number(opts.lat!.toFixed(6)),
          lng: Number(opts.lng!.toFixed(6)),
          place: place || undefined,
          distanceKm: roadDistanceFromHub(opts.lat!, opts.lng!),
        },
      };
    }
  } else if (!isTelanganaPin(pincode)) {
    // Only PIN codes outside Telangana (not 500xxx–509xxx) receive the out-of-region message.
    return { serviceable: false, reason: "outside_telangana", message: SITE.outOfZoneMessage, contacts };
  }

  await connectDB();
  const settings = await getSettings();

  if (settings.delivery.paused) {
    return {
      serviceable: false,
      reason: "paused",
      message: settings.delivery.restrictionMessage || "Deliveries are temporarily paused. Please check back soon.",
      contacts,
    };
  }
  if (!settings.delivery.acceptingOrders) {
    return {
      serviceable: false,
      reason: "not_accepting",
      message: settings.delivery.restrictionMessage || "We are not accepting new orders right now.",
      contacts,
    };
  }

  const analysis = hasCoords
    ? await analyzeCoordinatesLocation(opts.lat!, opts.lng!, { pincode: /^[1-9]\d{5}$/.test(pincode) ? pincode : undefined, geo })
    : await analyzeTelanganaLocation(pincode);

  // Measure from the store set in admin. With the default store the analysed distance is kept as is.
  const pricing = settings.delivery.pricing;
  const movedStore = Math.abs(pricing.storeLat - ORIGIN_HUB.lat) > 1e-4 || Math.abs(pricing.storeLng - ORIGIN_HUB.lng) > 1e-4;
  if (movedStore && Number.isFinite(analysis.lat) && Number.isFinite(analysis.lng)) {
    const targetLat = hasCoords ? opts.lat! : analysis.lat;
    const targetLng = hasCoords ? opts.lng! : analysis.lng;
    analysis.distanceKm = roadDistanceKm(pricing.storeLat, pricing.storeLng, targetLat, targetLng);
    Object.assign(analysis, etaForDistance(analysis.distanceKm));
  }
  analysis.originHub = pricing.storeName;

  // Pull admin-configured fees/minOrder for Hyderabad (Zone A) or Telangana (Zone B).
  const lookupPin = analysis.pincode || pincode;
  const matchedZone = lookupPin ? await DeliveryZone.findOne({ pincodes: lookupPin, active: true }).lean() : null;
  const targetCode = analysis.region === "Hyderabad" ? "A" : "B";
  const fallbackZone = matchedZone ?? (await DeliveryZone.findOne({ code: targetCode, active: true }).lean());

  const now = istNowHHMM();
  const { openTime, closeTime } = settings.delivery;
  const outsideHours = !opts.ignoreHours && (now < openTime || now >= closeTime);
  const hoursNote = outsideHours
    ? `Standard dispatch hours are ${openTime} – ${closeTime} IST; orders placed now will be scheduled for the next dispatch window.`
    : undefined;

  const zoneName =
    analysis.region === "Hyderabad"
      ? `Hyderabad (${analysis.area})`
      : `Telangana (${analysis.district})`;

  return {
    serviceable: true,
    zone: {
      code: fallbackZone?.code || targetCode,
      name: zoneName,
      etaLabel: analysis.etaLabel,
    },
    fee: pricing.enabled ? computeDeliveryCharges(analysis.distanceKm, pricing, 0).deliveryFee : fallbackZone?.fee ?? 0,
    freeAbove: pricing.enabled ? pricing.freeAbove : fallbackZone?.freeAbove ?? 0,
    pricing: pricing.enabled ? pricing : undefined,
    minOrder: fallbackZone?.minOrder ?? 0,
    location: {
      ...analysis,
      outsideHours,
      hoursNote,
    },
  };
}
