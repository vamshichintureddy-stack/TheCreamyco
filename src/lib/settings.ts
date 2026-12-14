import { safeQuery } from "./db";
import { AdminSettings } from "./models";
import { SITE } from "./site";
import { COMPLIANCE } from "./compliance";
import { DEFAULT_PRICING, type DeliveryPricing } from "./delivery-fee";

export type PublicSettings = {
  company: { name: string; phone: string; phone2: string; email: string; whatsapp: string; address: string; companyMap: string; storeMap: string };
  social: { instagram?: string; facebook?: string; youtube?: string };
  delivery: { paused: boolean; acceptingOrders: boolean; openTime: string; closeTime: string; restrictionMessage?: string; pricing: DeliveryPricing };
  taxPercent: number;
  notify: { adminWhatsapp: boolean; adminEmail: boolean; customerWhatsapp: boolean; customerEmail: boolean };
  fssai?: string;
  gst?: string;
};

export const DEFAULT_SETTINGS: PublicSettings = {
  company: {
    name: SITE.name,
    phone: SITE.phone,
    phone2: SITE.phone2,
    email: SITE.email,
    whatsapp: SITE.whatsapp,
    address: SITE.addressLines.join(" "),
    companyMap: SITE.companyMap,
    storeMap: SITE.storeMap,
  },
  social: {},
  delivery: { paused: false, acceptingOrders: true, openTime: "10:00", closeTime: "22:00", pricing: DEFAULT_PRICING },
  taxPercent: 0,
  notify: { adminWhatsapp: true, adminEmail: true, customerWhatsapp: true, customerEmail: true },
};

/** Fills gaps in saved delivery pricing with the defaults, so a half-saved record never breaks a quote. */
function pricingFrom(saved?: Record<string, unknown> | null): DeliveryPricing {
  const out = { ...DEFAULT_PRICING } as Record<string, unknown>;
  for (const [k, def] of Object.entries(DEFAULT_PRICING)) {
    const v = saved?.[k];
    if (v === undefined || v === null || v === "") continue;
    if (typeof def === "number") { const n = Number(v); if (Number.isFinite(n)) out[k] = n; }
    else if (typeof def === "boolean") out[k] = !!v;
    else out[k] = String(v);
  }
  return out as DeliveryPricing;
}

export async function getSettings(): Promise<PublicSettings> {
  let doc: Record<string, any> | null = null;
  doc = await safeQuery(async () => (await AdminSettings.findOne({ key: "main" }).lean()) as Record<string, any> | null, null);
  const pick = <T extends object>(base: T, over?: Partial<T> | null): T => {
    const out = { ...base } as Record<string, unknown>;
    for (const [k, v] of Object.entries(over || {})) if (v !== undefined && v !== null && v !== "") out[k] = v;
    return out as T;
  };
  return {
    company: pick(DEFAULT_SETTINGS.company, doc?.company),
    social: pick(DEFAULT_SETTINGS.social, doc?.social),
    delivery: { ...pick(DEFAULT_SETTINGS.delivery, doc?.delivery), pricing: pricingFrom(doc?.delivery?.pricing) },
    taxPercent: doc?.taxPercent ?? 0,
    notify: pick(DEFAULT_SETTINGS.notify, doc?.notify),
    fssai: COMPLIANCE.fssai,
    gst: COMPLIANCE.gst,
  };
}
