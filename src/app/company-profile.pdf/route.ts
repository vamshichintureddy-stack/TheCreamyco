import { companyProfilePdf } from "@/lib/profile-pdf";
import { getProducts } from "@/lib/queries";
import { getRanges } from "@/lib/ranges";
import { getSettings } from "@/lib/settings";
import { clientIp, handle } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Always made from the current flavours, contact details and wording, unless the owner uploaded their own PDF. */
export const GET = handle(async (req: Request) => {
  const settings = await getSettings();
  if (settings.profile.pdfUrl) return Response.redirect(new URL(settings.profile.pdfUrl, SITE.url), 302);
  rateLimit(`profile-pdf:${clientIp(req)}`, 20, 60_000);
  const [{ products }, ranges] = await Promise.all([getProducts({}), getRanges()]);
  const pdf = await companyProfilePdf(settings, products, ranges);
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": 'inline; filename="THE-CREAMY-CO-company-profile.pdf"', "Cache-Control": "public, max-age=0, s-maxage=300" },
  });
});
