import { AdminSettings } from "@/lib/models";
import { handle, ok, requireAdmin, audit, body } from "@/lib/http";
import { getSettings } from "@/lib/settings";
import { getInvoiceDetails } from "@/lib/invoice";
import { razorpayStatus } from "@/lib/razorpay";
import { optFile } from "@/lib/admin-resources";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const o = z.string().trim().max(500).optional();
// Map and social links are shown as clickable links on the public site, so only http(s) is accepted.
const link = z
  .string()
  .trim()
  .max(500)
  .transform((v) => (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? `https://${v}` : v))
  .refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v), "Links must start with https://")
  .optional();
const long = z.string().trim().max(1500).optional();
const hhmm = z.string().regex(/^\d{2}:\d{2}$/);
const num = (min: number, max: number) => z.coerce.number().min(min).max(max);
const pricing = z.object({
  enabled: z.boolean(),
  storeName: z.string().trim().min(1).max(80),
  storeLat: num(-90, 90),
  storeLng: num(-180, 180),
  freeKm: num(0, 500),
  perKm: num(0, 1000),
  maxFee: num(0, 100000),
  freeAbove: num(0, 1000000),
  handlingFee: num(0, 10000),
  handlingLabel: z.string().trim().max(60),
  gstPercent: num(0, 40),
});

export const GET = handle(async () => {
  await requireAdmin("dashboard");
  const s = await getSettings();
  const rp = razorpayStatus();
  // Only report whether integrations are configured — never the secret values.
  const integrations = {
    razorpay: rp.ready ? `Configured (${rp.mode} mode)` : rp.reason,
    webhookSecret: !!process.env.RAZORPAY_WEBHOOK_SECRET,
    whatsapp: !!(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
    email: !!(process.env.EMAIL_PROVIDER_API_KEY && process.env.EMAIL_FROM),
    cloudinary: !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET),
    fssai: !!process.env.FSSAI_LICENSE_NUMBER,
    gst: !!process.env.GST_NUMBER,
  };
  return ok({ settings: { ...s, invoice: await getInvoiceDetails() }, integrations });
});

export const PUT = handle(async (req: Request) => {
  const raw = await req.clone().json().catch(() => ({}));
  // Delivery operations can be changed by delivery managers; everything else needs Super Admin.
  const admin = await requireAdmin(Object.keys(raw).every((k) => k === "delivery") ? "delivery" : "settings");
  const d = await body(
    req,
    z.object({
      company: z.object({ name: o, phone: o, phone2: o, email: o, whatsapp: o, address: o, companyMap: link, storeMap: link }).optional(),
      social: z.object({ instagram: link, facebook: link, youtube: link }).optional(),
      delivery: z.object({ paused: z.boolean(), acceptingOrders: z.boolean(), openTime: hhmm, closeTime: hhmm, restrictionMessage: o, pricing: pricing.optional() }).optional(),
      taxPercent: z.coerce.number().min(0).max(40).optional(),
      wholesale: z.object({ minUnits: z.coerce.number().int().min(0).max(10000) }).optional(),
      seo: z
        .object({
          title: o,
          description: o,
          gaId: z.string().trim().toUpperCase().regex(/^(G-[A-Z0-9]{4,20})?$/, "The Google Analytics ID looks like G-XXXXXXXXXX").optional(),
          // Accept the bare code or the whole <meta> tag Google shows.
          searchConsole: z.string().trim().max(400).transform((v) => v.match(/content=["']([^"']+)["']/)?.[1] ?? v).refine((v) => /^[\w-]{0,120}$/.test(v), "Paste the Search Console code only").optional(),
        })
        .optional(),
      invoice: z.object({ legalName: o, business: o, location: o, bankName: o, accountName: o, accountNo: o, branch: o, ifsc: o, upi: z.string().trim().max(100).regex(/^([\w.-]+@[\w.-]+)?$/, "The UPI ID looks like name@bank").optional(), terms: long }).optional(),
      profile: z.object({ intro: long, story: long, manufacturing: long, wholesale: long, distributor: long, pdfUrl: optFile }).optional(),
      notify: z.object({ adminWhatsapp: z.boolean(), adminEmail: z.boolean(), customerWhatsapp: z.boolean(), customerEmail: z.boolean() }).optional(),
    })
  );
  await AdminSettings.updateOne({ key: "main" }, { $set: d }, { upsert: true });
  revalidatePath("/", "layout");
  await audit(admin, "update", "settings", "main", d, req);
  return ok({ ok: true });
});
