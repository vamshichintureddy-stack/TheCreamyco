import { Enquiry } from "@/lib/models";
import { handle, ok, body } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { requireTrade } from "@/lib/trade";
import { notifyAdminText, escHtml } from "@/lib/notify";
import { SITE } from "@/lib/site";
import { z } from "zod";

/** An approved account asks for a price on a pack that has none yet. It lands in Admin > Enquiries. */
export const POST = handle(async (req: Request) => {
  const { user, account } = await requireTrade();
  rateLimit(`trade-price:${user.id}`, 40, 60 * 60_000);
  const d = await body(req, z.object({ name: z.string().trim().min(1).max(120), size: z.string().trim().max(40), qty: z.number().int().min(1).max(10000).optional() }));
  await Enquiry.create({ type: "wholesale", name: account.fullName, company: account.businessName, email: account.email, mobile: account.mobile, city: account.city, quantity: d.qty ? `${d.qty} × ${d.size}` : d.size, message: `Price request for ${d.name} (${d.size}). Account ${account.applicationId}.` });
  await notifyAdminText(`Price request: ${d.name} for ${account.businessName}`, `<p>${escHtml(account.businessName)} (${account.applicationId}) is asking for a price on <b>${escHtml(d.name)}</b>, ${escHtml(d.size)}.</p><p><a href="${SITE.url}/admin/trade/${account._id}">Set the price</a></p>`);
  return ok({ ok: true });
});
