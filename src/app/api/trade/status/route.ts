import { connectDB } from "@/lib/db";
import { TradeAccount } from "@/lib/models";
import { handle, ok, body, clientIp, HttpError } from "@/lib/http";
import { mobile } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { notifyAdminText, escHtml } from "@/lib/notify";
import { SITE } from "@/lib/site";
import { z } from "zod";

const key = { applicationId: z.string().trim().toUpperCase().max(20), mobile };

/** Looks up one application. Needs both the application ID and the mobile number on it. */
async function find(applicationId: string, mob: string) {
  await connectDB();
  const a = await TradeAccount.findOne({ applicationId, mobile: mob });
  if (!a) throw new HttpError(404, "We couldn't find an application with that ID and mobile number.");
  return a;
}
type Doc = Awaited<ReturnType<typeof find>>;
const view = (a: Doc) => ({
  applicationId: a.applicationId,
  kind: a.kind,
  businessName: a.businessName,
  status: a.status,
  infoRequest: a.status === "info_requested" ? a.infoRequest : undefined,
  createdAt: a.createdAt,
  replies: a.replies.map((r) => ({ text: r.text, at: r.at })),
});

export const POST = handle(async (req: Request) => {
  rateLimit(`trade-status:${clientIp(req)}`, 12, 15 * 60_000);
  const d = await body(req, z.object(key));
  return ok({ application: view(await find(d.applicationId, d.mobile)) });
});

/** The applicant answers our question. The application goes back to "Under review". */
export const PUT = handle(async (req: Request) => {
  rateLimit(`trade-reply:${clientIp(req)}`, 6, 15 * 60_000);
  const d = await body(req, z.object({ ...key, reply: z.string().trim().min(2, "Write your reply").max(2000) }));
  const a = await find(d.applicationId, d.mobile);
  if (a.status !== "info_requested") throw new HttpError(409, "We don't need anything more for this application right now.");
  a.replies.push({ text: d.reply, at: new Date() });
  a.status = "pending";
  a.history.push({ status: "pending", at: new Date(), by: "applicant", note: "Sent the information we asked for" });
  await a.save();
  await notifyAdminText(`Reply on application ${a.applicationId}`, `<p><b>${escHtml(a.businessName)}</b> replied:</p><p>${escHtml(d.reply)}</p><p><a href="${SITE.url}/admin/trade/${a._id}">Open the application</a></p>`);
  return ok({ application: view(a) });
});
