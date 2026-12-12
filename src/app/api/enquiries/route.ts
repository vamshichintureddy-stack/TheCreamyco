import { connectDB } from "@/lib/db";
import { Enquiry } from "@/lib/models";
import { handle, ok, body, clientIp } from "@/lib/http";
import { enquirySchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { notifyAdminText } from "@/lib/notify";

const LABEL: Record<string, string> = {
  wholesale: "Wholesale enquiry",
  distributor: "Distributor enquiry",
  catering: "Catering enquiry",
  general: "General enquiry",
  partnership: "Business partnership request",
  quote: "Quote request",
  bulk: "Bulk order enquiry",
};
const esc = (s?: string) => (s || "").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);

export const POST = handle(async (req: Request) => {
  rateLimit(`enq:${clientIp(req)}`, 5, 10 * 60_000);
  const d = await body(req, enquirySchema);
  if (d.website) return ok({ ok: true }); // bot
  await connectDB();
  const { website: _hp, ...data } = d;
  const e = await Enquiry.create(data);
  notifyAdminText(
    `New ${LABEL[d.type]} — ${d.name}`,
    `<p><b>Name:</b> ${esc(d.name)}<br/><b>Company:</b> ${esc(d.company)}<br/><b>Mobile:</b> ${esc(d.mobile)}<br/><b>Email:</b> ${esc(d.email)}<br/><b>City:</b> ${esc(d.city)}<br/>${d.eventDate ? `<b>Event date:</b> ${esc(d.eventDate)}<br/>` : ""}${d.guests ? `<b>Guests / volume:</b> ${esc(d.guests)}<br/>` : ""}${d.quantity ? `<b>Bulk quantity:</b> ${esc(d.quantity)}<br/>` : ""}</p><p>${esc(d.message)}</p>`
  );
  return ok({ ok: true, id: String(e._id) }, 201);
});
