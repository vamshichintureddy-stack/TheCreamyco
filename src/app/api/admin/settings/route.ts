import { AdminSettings } from "@/lib/models";
import { handle, ok, requireAdmin, audit, body } from "@/lib/http";
import { getSettings } from "@/lib/settings";
import { razorpayStatus } from "@/lib/razorpay";
import { z } from "zod";

const o = z.string().trim().optional();
const hhmm = z.string().regex(/^\d{2}:\d{2}$/);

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
  return ok({ settings: s, integrations });
});

export const PUT = handle(async (req: Request) => {
  const raw = await req.clone().json().catch(() => ({}));
  // Delivery operations can be changed by delivery managers; everything else needs Super Admin.
  const admin = await requireAdmin(Object.keys(raw).every((k) => k === "delivery") ? "delivery" : "settings");
  const d = await body(
    req,
    z.object({
      company: z.object({ name: o, phone: o, phone2: o, email: o, whatsapp: o, address: o, companyMap: o, storeMap: o }).optional(),
      social: z.object({ instagram: o, facebook: o, youtube: o }).optional(),
      delivery: z.object({ paused: z.boolean(), acceptingOrders: z.boolean(), openTime: hhmm, closeTime: hhmm, restrictionMessage: o }).optional(),
      taxPercent: z.coerce.number().min(0).max(40).optional(),
      seo: z.object({ title: o, description: o }).optional(),
      notify: z.object({ adminWhatsapp: z.boolean(), adminEmail: z.boolean(), customerWhatsapp: z.boolean(), customerEmail: z.boolean() }).optional(),
    })
  );
  await AdminSettings.updateOne({ key: "main" }, { $set: d }, { upsert: true });
  await audit(admin, "update", "settings", "main", d, req);
  return ok({ ok: true });
});
