import { Product } from "@/lib/models";
import { loadOrderFor } from "@/lib/order-access";
import { getSettings } from "@/lib/settings";
import { getInvoiceDetails } from "@/lib/invoice";
import { hasInvoice } from "@/lib/invoice-state";
import { invoiceFile, invoicePdf } from "@/lib/invoice-pdf";
import { clientIp, handle, HttpError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Downloads the invoice. Only the customer, staff, or someone holding the private link in the order email can open it. */
export const GET = handle(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  rateLimit(`invoice-pdf:${clientIp(req)}`, 30, 60_000);
  const r = await loadOrderFor((await params).id, new URL(req.url).searchParams.get("k") ?? undefined);
  if (!r || !hasInvoice(r.order)) throw new HttpError(404, "Invoice not found. Please sign in, or open the link from your order email.");
  const o = r.order;
  const [settings, details, products] = await Promise.all([
    getSettings(),
    getInvoiceDetails(),
    Product.find({ _id: { $in: o.items.map((i) => i.product).filter(Boolean) } }).select("shortDescription").lean(),
  ]);
  const about = Object.fromEntries(products.map((p) => [String(p._id), (p.shortDescription ?? "").trim().replace(/\.$/, "")]));
  const pdf = await invoicePdf(o, settings, details, about);
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${invoiceFile(o)}"`, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
  });
});
