import "server-only";
import { PinLookup } from "./models";

export const ORIGIN_HUB = {
  name: "Bahadurpally, Hyderabad",
  pincode: "500043",
  lat: 17.5476,
  lng: 78.4267,
  state: "Telangana",
} as const;

export const isTelanganaPin = (pin: string) => /^50[0-9]\d{3}$/.test(pin);
export const isHyderabadPin = (pin: string) => /^500\d{3}$/.test(pin) || /^501[1-5]\d{2}$/.test(pin);

export type EtaTier = {
  etaLabel: string;
  etaMinutes: number;
  tierLabel: string;
};

/** Exact delivery time tiers based on distance from Bahadurpally hub. */
export function etaForDistance(distanceKm: number): EtaTier {
  if (distanceKm <= 30) return { etaLabel: "30 mins", etaMinutes: 30, tierLabel: "1–30 km · Express Hyderabad" };
  if (distanceKm <= 80) return { etaLabel: "1 hour", etaMinutes: 60, tierLabel: "30–80 km · Greater Hyderabad & Suburbs" };
  if (distanceKm <= 150) return { etaLabel: "1 hr 40 mins", etaMinutes: 100, tierLabel: "80–150 km · Regional Telangana" };
  return { etaLabel: "2:00 hours+", etaMinutes: 120, tierLabel: "150+ km · Outstation Telangana" };
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Approximate road distance in km between two points (straight line × 1.25 for roads). */
export function roadDistanceKm(fromLat: number, fromLng: number, toLat: number, toLng: number): number {
  const straight = haversineKm(fromLat, fromLng, toLat, toLng);
  if (straight < 0.4) return 1;
  return Math.max(1, Number((straight * 1.25).toFixed(1)));
}

/** Approximate road distance in km from Bahadurpally (500043). */
export function roadDistanceFromHub(lat: number, lng: number): number {
  return roadDistanceKm(ORIGIN_HUB.lat, ORIGIN_HUB.lng, lat, lng);
}

type PinRef = { area: string; district: string; region: "Hyderabad" | "Telangana"; lat: number; lng: number };

const KNOWN_PINS: Record<string, PinRef> = {
  "500043": { area: "Bahadurpally / Dundigal", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.5476, lng: 78.4267 },
  "500072": { area: "Kukatpally", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.4907, lng: 78.4014 },
  "500090": { area: "Bachupally / Nizampet", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.5305, lng: 78.3746 },
  "500055": { area: "Quthbullapur / Jeedimetla", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.5174, lng: 78.4452 },
  "500054": { area: "IDA Jeedimetla / Shapur Nagar", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.5150, lng: 78.4600 },
  "500085": { area: "KPHB Colony", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.4840, lng: 78.3890 },
  "500049": { area: "Miyapur", district: "Rangareddy", region: "Hyderabad", lat: 17.4968, lng: 78.3614 },
  "500084": { area: "Kondapur", district: "Rangareddy", region: "Hyderabad", lat: 17.4622, lng: 78.3568 },
  "500081": { area: "Madhapur / HITEC City", district: "Rangareddy", region: "Hyderabad", lat: 17.4483, lng: 78.3915 },
  "500032": { area: "Gachibowli / Financial District", district: "Rangareddy", region: "Hyderabad", lat: 17.4401, lng: 78.3489 },
  "500033": { area: "Jubilee Hills", district: "Hyderabad", region: "Hyderabad", lat: 17.4319, lng: 78.4071 },
  "500034": { area: "Banjara Hills", district: "Hyderabad", region: "Hyderabad", lat: 17.4156, lng: 78.4347 },
  "500018": { area: "Sanathnagar / Erragadda", district: "Hyderabad", region: "Hyderabad", lat: 17.4561, lng: 78.4430 },
  "500037": { area: "Balanagar", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.4720, lng: 78.4470 },
  "500016": { area: "Begumpet", district: "Hyderabad", region: "Hyderabad", lat: 17.4447, lng: 78.4664 },
  "500003": { area: "Secunderabad", district: "Hyderabad", region: "Hyderabad", lat: 17.4399, lng: 78.4983 },
  "500001": { area: "Abids / Nampally", district: "Hyderabad", region: "Hyderabad", lat: 17.3916, lng: 78.4741 },
  "500082": { area: "Somajiguda / Khairatabad", district: "Hyderabad", region: "Hyderabad", lat: 17.4239, lng: 78.4586 },
  "500038": { area: "SR Nagar / Ameerpet", district: "Hyderabad", region: "Hyderabad", lat: 17.4426, lng: 78.4465 },
  "500014": { area: "Kompally / Gundlapochampally", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.5432, lng: 78.4857 },
  "500010": { area: "Alwal / Bolarum", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.5030, lng: 78.5040 },
  "500067": { area: "Suchitra / Bowenpally", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.4880, lng: 78.4820 },
  "500011": { area: "Bowenpally", district: "Hyderabad", region: "Hyderabad", lat: 17.4688, lng: 78.4748 },
  "500015": { area: "Trimulgherry", district: "Hyderabad", region: "Hyderabad", lat: 17.4765, lng: 78.5040 },
  "500062": { area: "ECIL / A.S. Rao Nagar", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.4750, lng: 78.5620 },
  "500039": { area: "Uppal", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.4018, lng: 78.5602 },
  "500036": { area: "Dilsukhnagar", district: "Hyderabad", region: "Hyderabad", lat: 17.3688, lng: 78.5247 },
  "500074": { area: "L.B. Nagar", district: "Rangareddy", region: "Hyderabad", lat: 17.3457, lng: 78.5522 },
  "500050": { area: "Chandanagar", district: "Rangareddy", region: "Hyderabad", lat: 17.4948, lng: 78.3270 },
  "500019": { area: "Lingampally / BHEL", district: "Rangareddy", region: "Hyderabad", lat: 17.4930, lng: 78.3130 },
  "500089": { area: "Manikonda", district: "Rangareddy", region: "Hyderabad", lat: 17.4021, lng: 78.3822 },
  "500075": { area: "Kokapet / Narsingi", district: "Rangareddy", region: "Hyderabad", lat: 17.3870, lng: 78.3340 },
  "500048": { area: "Attapur / Rajendranagar", district: "Rangareddy", region: "Hyderabad", lat: 17.3616, lng: 78.4270 },
  "500028": { area: "Mehdipatnam", district: "Hyderabad", region: "Hyderabad", lat: 17.3958, lng: 78.4312 },
  "500008": { area: "Tolichowki / Golconda", district: "Hyderabad", region: "Hyderabad", lat: 17.3982, lng: 78.4148 },
  "501401": { area: "Medchal", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.6290, lng: 78.4810 },
  "501301": { area: "Ghatkesar", district: "Medchal-Malkajgiri", region: "Hyderabad", lat: 17.4520, lng: 78.6810 },
  "501510": { area: "Shamshabad", district: "Rangareddy", region: "Hyderabad", lat: 17.2603, lng: 78.3965 },
  "502319": { area: "Patancheru", district: "Sangareddy", region: "Hyderabad", lat: 17.5326, lng: 78.2648 },
  "502001": { area: "Sangareddy", district: "Sangareddy", region: "Telangana", lat: 17.6194, lng: 78.0816 },
  "502103": { area: "Siddipet", district: "Siddipet", region: "Telangana", lat: 18.1019, lng: 78.8521 },
  "508116": { area: "Bhongir (Yadadri)", district: "Yadadri Bhuvanagiri", region: "Telangana", lat: 17.5133, lng: 78.8887 },
  "506002": { area: "Warangal / Hanamkonda", district: "Warangal", region: "Telangana", lat: 17.9689, lng: 79.5941 },
  "505001": { area: "Karimnagar", district: "Karimnagar", region: "Telangana", lat: 18.4386, lng: 79.1288 },
  "503001": { area: "Nizamabad", district: "Nizamabad", region: "Telangana", lat: 18.6725, lng: 78.0941 },
  "507001": { area: "Khammam", district: "Khammam", region: "Telangana", lat: 17.2473, lng: 80.1514 },
  "508001": { area: "Nalgonda", district: "Nalgonda", region: "Telangana", lat: 17.0575, lng: 79.2684 },
  "509001": { area: "Mahabubnagar", district: "Mahabubnagar", region: "Telangana", lat: 16.7488, lng: 78.0035 },
  "504001": { area: "Adilabad", district: "Adilabad", region: "Telangana", lat: 19.6641, lng: 78.5320 },
};

const PREFIX_CENTROIDS: Record<string, PinRef> = {
  "500": { area: "Hyderabad Metro", district: "Hyderabad", region: "Hyderabad", lat: 17.4300, lng: 78.4500 },
  "501": { area: "Hyderabad Suburbs / Rangareddy", district: "Rangareddy", region: "Hyderabad", lat: 17.3800, lng: 78.5600 },
  "502": { area: "Sangareddy / Medak / Siddipet", district: "Sangareddy", region: "Telangana", lat: 17.7800, lng: 78.3000 },
  "503": { area: "Nizamabad / Kamareddy", district: "Nizamabad", region: "Telangana", lat: 18.6725, lng: 78.0941 },
  "504": { area: "Adilabad / Nirmal / Mancherial", district: "Adilabad", region: "Telangana", lat: 19.1500, lng: 78.8500 },
  "505": { area: "Karimnagar / Jagtial / Peddapalli", district: "Karimnagar", region: "Telangana", lat: 18.4386, lng: 79.1288 },
  "506": { area: "Warangal / Hanamkonda / Jangaon", district: "Warangal", region: "Telangana", lat: 17.9689, lng: 79.5941 },
  "507": { area: "Khammam / Kothagudem", district: "Khammam", region: "Telangana", lat: 17.2473, lng: 80.1514 },
  "508": { area: "Nalgonda / Suryapet / Yadadri", district: "Nalgonda", region: "Telangana", lat: 17.0575, lng: 79.2684 },
  "509": { area: "Mahabubnagar / Nagarkurnool / Gadwal", district: "Mahabubnagar", region: "Telangana", lat: 16.7488, lng: 78.0035 },
};

export type LocationAnalysis = {
  pincode: string;
  area: string;
  district: string;
  region: "Hyderabad" | "Telangana";
  distanceKm: number;
  etaLabel: string;
  etaMinutes: number;
  tierLabel: string;
  aiSummary: string;
  detectedAddress?: string;
  lat: number;
  lng: number;
  locationSource: "gps" | "pincode";
  originHub: string;
  originPincode: string;
};

export type ReverseGeoResult = {
  pincode?: string;
  street?: string;
  area?: string;
  city?: string;
  district?: string;
  state?: string;
  countryCode?: string;
  displayName?: string;
};

// Coarse boundary polygon of Telangana state used when reverse-geocoding cannot determine state.
const TELANGANA_POLYGON: Array<[number, number]> = [
  [19.75, 78.20],
  [19.88, 78.65],
  [19.55, 79.40],
  [19.45, 79.95],
  [18.75, 80.35],
  [18.15, 80.75],
  [17.75, 81.10],
  [17.20, 81.15],
  [16.85, 80.45],
  [16.65, 79.95],
  [16.50, 79.35],
  [16.05, 78.80],
  [15.85, 78.15],
  [15.95, 77.65],
  [16.45, 77.40],
  [16.95, 77.45],
  [17.25, 77.45],
  [17.70, 77.45],
  [18.10, 77.55],
  [18.65, 77.80],
  [19.15, 77.90],
];

function pointInPolygon(lat: number, lng: number, polygon: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i];
    const [yj, xj] = polygon[j];
    const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isCoordsInTelangana(lat: number, lng: number, geo?: ReverseGeoResult): boolean {
  if (geo?.countryCode && geo.countryCode.toLowerCase() !== "in") return false;
  if (geo?.state) {
    return /telangana/i.test(geo.state);
  }
  if (geo?.pincode) {
    return isTelanganaPin(geo.pincode);
  }
  if (haversineKm(ORIGIN_HUB.lat, ORIGIN_HUB.lng, lat, lng) <= 40) {
    return true;
  }
  return pointInPolygon(lat, lng, TELANGANA_POLYGON);
}

export function findNearestKnownLocality(lat: number, lng: number): PinRef & { pincode: string; straightKm: number } {
  let bestPin = "500043";
  let bestRef = KNOWN_PINS["500043"];
  let bestDist = Infinity;
  for (const [pin, ref] of Object.entries(KNOWN_PINS)) {
    const d = haversineKm(lat, lng, ref.lat, ref.lng);
    if (d < bestDist) {
      bestDist = d;
      bestPin = pin;
      bestRef = ref;
    }
  }
  return { ...bestRef, pincode: bestPin, straightKm: bestDist };
}

type CachedEntry = { data: LocationAnalysis; expiresAt: number };
const pinCache = new Map<string, CachedEntry>();

async function fetchIndiaPost(pincode: string): Promise<{ area?: string; district?: string; block?: string; offices: string[] } | null> {
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: AbortSignal.timeout(3500),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const arr = (await res.json()) as Array<{
      Status?: string;
      PostOffice?: Array<{ Name?: string; District?: string; Block?: string; Region?: string }>;
    }>;
    const first = arr?.[0];
    if (first?.Status !== "Success" || !first.PostOffice?.length) return null;
    const offices = first.PostOffice.map((p) => p.Name).filter((x): x is string => !!x);
    const po = first.PostOffice[0];
    return {
      area: offices.slice(0, 2).join(" / ") || po.Block || undefined,
      district: po.District || undefined,
      block: po.Block || undefined,
      offices,
    };
  } catch {
    return null;
  }
}

async function geocodePincode(pincode: string): Promise<{ lat: number; lng: number; displayName?: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?postalcode=${pincode}&country=India&format=json&limit=1`,
      {
        signal: AbortSignal.timeout(3500),
        headers: { "User-Agent": "TheCreamyCo/1.0 (delivery-locator)", Accept: "application/json" },
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ lat?: string; lon?: string; display_name?: string }>;
    const row = rows?.[0];
    if (!row?.lat || !row?.lon) return null;
    const lat = Number(row.lat);
    const lng = Number(row.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat, lng, displayName: row.display_name };
  } catch {
    return null;
  }
}

async function analyzeWithGroq(input: {
  pincode: string;
  area: string;
  district: string;
  region: "Hyderabad" | "Telangana";
  distanceKm: number;
  etaLabel: string;
  offices: string[];
  hasExactCoords: boolean;
}): Promise<{ area?: string; district?: string; distanceKm?: number; summary?: string } | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  try {
    const prompt = [
      `You are a Telangana delivery logistics assistant for THE CREAMY CO, dispatching from ${ORIGIN_HUB.name} (${ORIGIN_HUB.pincode}, lat ${ORIGIN_HUB.lat}, lng ${ORIGIN_HUB.lng}).`,
      `Analyze Telangana PIN ${input.pincode}.`,
      `Known data: area="${input.area}", district="${input.district}", region="${input.region}", postOffices=${JSON.stringify(input.offices.slice(0, 5))}, calculatedRoadDistanceKm=${input.distanceKm} (exactCoords=${input.hasExactCoords}).`,
      `Return strict JSON ONLY with keys:`,
      `- "area": clean primary locality/area name in Telangana`,
      `- "district": Telangana district name`,
      `- "distanceKm": numeric road distance in km from Bahadurpally (${input.hasExactCoords ? `keep close to ${input.distanceKm}` : "estimate accurately from Bahadurpally, Hyderabad"})`,
      `- "summary": 1 concise sentence (max 22 words) describing the location and route/delivery corridor from Bahadurpally, Hyderabad.`,
    ].join("\n");

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(4500),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "qwen/qwen3.8-27b",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
        max_tokens: 280,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const raw = data?.choices?.[0]?.message?.content?.trim();
    if (!raw) return null;
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
    return {
      area: typeof parsed.area === "string" && parsed.area.trim() ? parsed.area.trim().slice(0, 120) : undefined,
      district: typeof parsed.district === "string" && parsed.district.trim() ? parsed.district.trim().slice(0, 80) : undefined,
      distanceKm: typeof parsed.distanceKm === "number" && Number.isFinite(parsed.distanceKm) && parsed.distanceKm > 0 ? Number(parsed.distanceKm.toFixed(1)) : undefined,
      summary: typeof parsed.summary === "string" && parsed.summary.trim() ? parsed.summary.trim().slice(0, 220) : undefined,
    };
  } catch {
    return null;
  }
}

export async function analyzeCoordinatesLocation(
  gpsLat: number,
  gpsLng: number,
  opts: { pincode?: string; geo?: ReverseGeoResult } = {}
): Promise<LocationAnalysis> {
  const geo = opts.geo ?? (await reverseGeocodeCoords(gpsLat, gpsLng));
  const nearest = findNearestKnownLocality(gpsLat, gpsLng);
  const resolvedPin = (opts.pincode && /^[1-9]\d{5}$/.test(opts.pincode) ? opts.pincode : geo.pincode) || "";

  const distanceKm = roadDistanceFromHub(gpsLat, gpsLng);
  const area =
    [geo.street, geo.area].filter(Boolean).join(", ") ||
    geo.city ||
    (nearest.straightKm <= 25 ? `Near ${nearest.area}` : `${nearest.district} region`);
  const district = geo.district || nearest.district;
  const region: "Hyderabad" | "Telangana" =
    distanceKm <= 35 || (resolvedPin ? isHyderabadPin(resolvedPin) : false) ? "Hyderabad" : "Telangana";

  const tier = etaForDistance(distanceKm);
  const detectedAddress = [geo.street, geo.area, geo.city, geo.district, geo.state]
    .filter((v, i, arr) => !!v && arr.indexOf(v) === i)
    .join(", ");

  const ai = await analyzeWithGroq({
    pincode: resolvedPin || `${gpsLat.toFixed(4)},${gpsLng.toFixed(4)}`,
    area,
    district,
    region,
    distanceKm,
    etaLabel: tier.etaLabel,
    offices: [],
    hasExactCoords: true,
  });

  const finalArea = ai?.area && !geo.area && !geo.street ? ai.area : area;
  const finalDistrict = ai?.district && !geo.district ? ai.district : district;
  const aiSummary =
    ai?.summary ||
    `${finalArea}, ${finalDistrict} (${gpsLat.toFixed(4)}, ${gpsLng.toFixed(4)}) is ~${distanceKm} km from ${ORIGIN_HUB.name} — estimated delivery ${tier.etaLabel}.`;

  const result: LocationAnalysis = {
    pincode: resolvedPin,
    area: finalArea,
    district: finalDistrict,
    region,
    distanceKm,
    etaLabel: tier.etaLabel,
    etaMinutes: tier.etaMinutes,
    tierLabel: tier.tierLabel,
    aiSummary,
    detectedAddress: detectedAddress || undefined,
    lat: Number(gpsLat.toFixed(6)),
    lng: Number(gpsLng.toFixed(6)),
    locationSource: "gps",
    originHub: ORIGIN_HUB.name,
    originPincode: ORIGIN_HUB.pincode,
  };

  if (resolvedPin && isTelanganaPin(resolvedPin)) {
    upsertPinLookup(result).catch(() => {});
  }

  return result;
}

export async function analyzeTelanganaLocation(
  pincode: string,
  gpsLat?: number,
  gpsLng?: number
): Promise<LocationAnalysis> {
  const hasGps = typeof gpsLat === "number" && typeof gpsLng === "number" && Number.isFinite(gpsLat) && Number.isFinite(gpsLng);
  if (hasGps) {
    return analyzeCoordinatesLocation(gpsLat!, gpsLng!, { pincode });
  }

  // Use in-memory cache for pure PIN lookups (GPS lookups compute exact distance live).
  if (!hasGps) {
    const cached = pinCache.get(pincode);
    if (cached && cached.expiresAt > Date.now()) {
      upsertPinLookup(cached.data).catch(() => {});
      return cached.data;
    }
  }

  const known = KNOWN_PINS[pincode];
  const prefixRef = PREFIX_CENTROIDS[pincode.slice(0, 3)] ?? PREFIX_CENTROIDS["500"];

  const [postData, geoData] = await Promise.all([
    fetchIndiaPost(pincode),
    known ? Promise.resolve({ lat: known.lat, lng: known.lng }) : geocodePincode(pincode),
  ]);

  const pinLat = geoData?.lat ?? known?.lat ?? prefixRef.lat;
  const pinLng = geoData?.lng ?? known?.lng ?? prefixRef.lng;
  const hasExactCoords = hasGps || !!known || !!geoData;

  const targetLat = hasGps ? gpsLat! : pinLat;
  const targetLng = hasGps ? gpsLng! : pinLng;

  let distanceKm = roadDistanceFromHub(targetLat, targetLng);
  let area = known?.area || postData?.area || prefixRef.area;
  let district = known?.district || postData?.district || prefixRef.district;

  const region: "Hyderabad" | "Telangana" =
    known?.region ?? (isHyderabadPin(pincode) || distanceKm <= 35 ? "Hyderabad" : "Telangana");

  const initialTier = etaForDistance(distanceKm);

  const ai = await analyzeWithGroq({
    pincode,
    area,
    district,
    region,
    distanceKm,
    etaLabel: initialTier.etaLabel,
    offices: postData?.offices ?? [],
    hasExactCoords,
  });

  if (ai?.area && !known) area = ai.area;
  if (ai?.district && !known) district = ai.district;
  if (ai?.distanceKm && !hasExactCoords) {
    distanceKm = ai.distanceKm;
  }

  const finalRegion: "Hyderabad" | "Telangana" =
    known?.region ?? (isHyderabadPin(pincode) || distanceKm <= 35 ? "Hyderabad" : "Telangana");
  const tier = etaForDistance(distanceKm);

  const aiSummary =
    ai?.summary ||
    `${area}, ${district} (${pincode}) is ~${distanceKm} km from ${ORIGIN_HUB.name} — estimated delivery ${tier.etaLabel}.`;

  const result: LocationAnalysis = {
    pincode,
    area,
    district,
    region: finalRegion,
    distanceKm,
    etaLabel: tier.etaLabel,
    etaMinutes: tier.etaMinutes,
    tierLabel: tier.tierLabel,
    aiSummary,
    lat: Number(targetLat.toFixed(6)),
    lng: Number(targetLng.toFixed(6)),
    locationSource: hasGps ? "gps" : "pincode",
    originHub: ORIGIN_HUB.name,
    originPincode: ORIGIN_HUB.pincode,
  };

  if (!hasGps) {
    pinCache.set(pincode, { data: result, expiresAt: Date.now() + 24 * 3600_000 });
  }
  upsertPinLookup(result).catch(() => {});

  return result;
}

async function upsertPinLookup(r: LocationAnalysis) {
  try {
    await PinLookup.findOneAndUpdate(
      { pincode: r.pincode },
      {
        $set: {
          area: r.area,
          district: r.district,
          region: r.region,
          distanceKm: r.distanceKm,
          etaLabel: r.etaLabel,
          etaMinutes: r.etaMinutes,
          tierLabel: r.tierLabel,
          aiSummary: r.aiSummary,
          lat: r.lat,
          lng: r.lng,
          lastCheckedAt: new Date(),
        },
        $inc: { checkedCount: 1 },
      },
      { upsert: true }
    );
  } catch {
    // non-fatal
  }
}

export const DEFAULT_TELANGANA_PINS = [
  "500043", // Bahadurpally (Hub)
  "500072", // Kukatpally
  "500090", // Bachupally
  "500081", // Madhapur
  "500032", // Gachibowli
  "500001", // Hyderabad (Abids)
  "501401", // Medchal
  "502319", // Patancheru
  "506002", // Warangal
  "505001", // Karimnagar
  "503001", // Nizamabad
  "508001", // Nalgonda
];

export type RecentPinSummary = {
  pincode: string;
  area: string;
  district: string;
  region: string;
  distanceKm: number;
  etaLabel: string;
};

export async function getRecentTelanganaPins(limit = 12): Promise<RecentPinSummary[]> {
  try {
    const docs = await PinLookup.find({})
      .sort({ lastCheckedAt: -1 })
      .limit(limit)
      .select("pincode area district region distanceKm etaLabel -_id")
      .lean();
    if (docs.length >= 6) return docs as unknown as RecentPinSummary[];

    const existing = new Set(docs.map((d) => d.pincode));
    const seededDefaults: RecentPinSummary[] = DEFAULT_TELANGANA_PINS.filter((p) => !existing.has(p)).map((p) => {
      const ref = KNOWN_PINS[p];
      const km = roadDistanceFromHub(ref.lat, ref.lng);
      const t = etaForDistance(km);
      return {
        pincode: p,
        area: ref.area,
        district: ref.district,
        region: ref.region,
        distanceKm: km,
        etaLabel: t.etaLabel,
      };
    });
    return [...(docs as unknown as RecentPinSummary[]), ...seededDefaults].slice(0, limit);
  } catch {
    return DEFAULT_TELANGANA_PINS.slice(0, limit).map((p) => {
      const ref = KNOWN_PINS[p];
      const km = roadDistanceFromHub(ref.lat, ref.lng);
      const t = etaForDistance(km);
      return {
        pincode: p,
        area: ref.area,
        district: ref.district,
        region: ref.region,
        distanceKm: km,
        etaLabel: t.etaLabel,
      };
    });
  }
}

export async function reverseGeocodeCoords(lat: number, lng: number): Promise<ReverseGeoResult> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
      {
        signal: AbortSignal.timeout(4500),
        headers: { "User-Agent": "TheCreamyCo/1.0 (delivery-locator)", Accept: "application/json" },
      }
    );
    if (!res.ok) return {};
    const data = (await res.json()) as {
      display_name?: string;
      address?: Record<string, string>;
    };
    const a = data.address || {};
    const rawPin = (a.postcode || "").replace(/\D/g, "").slice(0, 6);
    return {
      pincode: /^[1-9]\d{5}$/.test(rawPin) ? rawPin : undefined,
      street: [a.road, a.neighbourhood].filter(Boolean).join(", ") || undefined,
      area: a.suburb || a.city_district || a.town || a.village || a.county || undefined,
      city: a.city || a.town || a.state_district || undefined,
      district: a.state_district || a.county || a.city || undefined,
      state: a.state || undefined,
      countryCode: a.country_code || undefined,
      displayName: data.display_name,
    };
  } catch {
    return {};
  }
}
