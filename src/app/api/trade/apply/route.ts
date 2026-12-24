import { connectDB } from "@/lib/db";
import { TradeAccount } from "@/lib/models";
import { handle, ok, body, clientIp, HttpError } from "@/lib/http";
import { tradeApplicationSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { newApplicationId } from "@/lib/trade";
import { emailLayout, escHtml, notifyAdminText, queueEmail } from "@/lib/notify";
import { SITE } from "@/lib/site";

export const POST = handle(async (req: Request) => {
  rateLimit(`trade-apply:${clientIp(req)}`, 5, 60 * 60_000);
  const { website, ...d } = await body(req, tradeApplicationSchema);
  if (website) return ok({ ok: true }); // bot
  await connectDB();
  // One open application per phone or email, so a double click or a second try doesn't create twins.
  const open = await TradeAccount.exists({ $or: [{ mobile: d.mobile }, { email: d.email }], status: { $in: ["pending", "info_requested", "approved", "suspended"] } });
  if (open) throw new HttpError(409, "We already have an application with this mobile number or email. Check its status with your application ID, or call us.");
  const a = await TradeAccount.create({
    ...d,
    gst: d.gst || undefined,
    message: d.message || undefined,
    applicationId: newApplicationId(d.kind),
    history: [{ status: "pending", at: new Date(), by: "applicant", note: "Application received" }],
  });
  const kind = d.kind === "distributor" ? "distributor" : "retailer";
  await Promise.allSettled([
    notifyAdminText(
      `New ${kind} application: ${d.businessName}`,
      `<p><b>${escHtml(d.businessName)}</b> (${escHtml(d.businessType)})<br/>${escHtml(d.fullName)} · ${escHtml(d.mobile)} · ${escHtml(d.email)}<br/>${escHtml(d.area)}, ${escHtml(d.city)} ${escHtml(d.pincode)}<br/>Expected monthly order: ${escHtml(d.expectedMonthly)}<br/>GST: ${escHtml(d.gst || "not given")}</p><p>${escHtml(d.message)}</p><p><a href="${SITE.url}/admin/trade/${a._id}">Open application ${a.applicationId}</a></p>`
    ),
    queueEmail(
      d.email,
      `We received your application, ${a.applicationId}`,
      emailLayout("Thank you for applying", `<p>Hi ${escHtml(d.fullName)}, we have your ${kind} application for <b>${escHtml(d.businessName)}</b>.</p><p>Your application ID is <b>${a.applicationId}</b>. Keep it to check your status at <a href="${SITE.url}/application-status">${SITE.url}/application-status</a>.</p>`)
    ),
  ]);
  return ok({ ok: true, applicationId: a.applicationId }, 201);
});
