import "server-only";
import fs from "fs";
import path from "path";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { OrderDoc } from "./OrderView";
import type { PublicSettings } from "@/lib/settings";
import { inr } from "@/lib/site";
import { deliveryBillLines } from "@/lib/delivery-fee";
import { PrintButton } from "./account/PrintButton";

/* Brand files: drop a new file into public/images/brand and the invoice picks it up. */
const pub = (p: string) => fs.existsSync(path.join(process.cwd(), "public", p));
const brandFile = (...c: string[]) => c.find((p) => pub(p.replace(/^\//, "")));

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = (n: number) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ""}`);
const three = (n: number) => `${n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? " " : ""}` : ""}${n % 100 ? two(n % 100) : ""}`;
/** Indian numbering: 1,23,45,678 → One Crore Twenty Three Lakh … */
function words(n: number): string {
  if (n === 0) return "Zero";
  const parts: string[] = [];
  const crore = Math.floor(n / 1e7), lakh = Math.floor((n % 1e7) / 1e5), thousand = Math.floor((n % 1e5) / 1e3), rest = n % 1e3;
  if (crore) parts.push(`${words(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (rest) parts.push(three(rest));
  return parts.join(" ");
}
const amountInWords = (x: number) => {
  const r = Math.floor(x), p = Math.round((x - r) * 100);
  return `Rupees ${words(r)}${p ? ` and ${two(p)} Paise` : ""} only`;
};

const inr2 = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0);
const date = (d: string) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });
const time = (d: string) => new Date(d).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });

export function InvoiceDoc({ o, s, backHref }: { o: OrderDoc; s: PublicSettings; backHref: string }) {
  const a = o.address;
  const company = s.company.name.replace(/\.$/, "");
  const logo = brandFile("/images/brand/logo.png", "/images/brand/logo.webp", "/brand/logo.jpg");
  // The stamp with the founder's signature across it; falls back to a plain stamp + separate signature.
  const sealed = brandFile("/images/brand/stamp-signature.png");
  const stamp = sealed ? undefined : brandFile("/images/brand/stamp.png");
  const signature = brandFile("/images/brand/signature.png", "/images/brand/signature.webp");
  const issued = o.paidAt || o.createdAt;
  const invoiceNo = `INV-${o.orderNo}`;
  const taxInvoice = !!s.gst;
  const halfRate = s.taxPercent ? s.taxPercent / 2 : 0;
  const refunded = o.paymentStatus !== "paid";

  return (
    <section className="paper min-h-screen pb-20 pt-28 text-ink md:pt-32">
      <div className="mx-auto max-w-[860px] px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link href={backHref} className="inline-flex items-center gap-1.5 text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">
            <ArrowLeft size={15} /> Back to order
          </Link>
          <PrintButton />
        </div>

        <article className="tone-fixed print-doc relative overflow-hidden rounded-[18px] border border-ink/10 bg-card shadow-[0_1px_2px_rgba(42,30,23,0.08),0_30px_60px_-30px_rgba(42,30,23,0.45)]">
          {/* top band */}
          <div className="h-2 bg-[linear-gradient(90deg,#2a0850,#3b0c6b_55%,#d8b98a)]" />

          <div className="p-6 sm:p-10">
            {/* ---------- header ---------- */}
            <header className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
              <div className="flex items-start gap-4">
                {logo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt={`${company} logo`} className="size-16 shrink-0 rounded-full object-contain sm:size-[72px]" />
                )}
                <div>
                  <p className="font-serif text-[26px] font-[500] leading-none tracking-[0.04em]">{company}</p>
                  <p className="mt-2 max-w-[300px] text-[12px] leading-relaxed text-ink/60">{s.company.address}</p>
                  <p className="text-[12px] text-ink/60">
                    {s.company.phone}
                    {s.company.phone2 && ` · ${s.company.phone2}`} · {s.company.email}
                  </p>
                  {(s.gst || s.fssai) && (
                    <p className="mt-1 text-[12px] font-semibold text-ink/75">
                      {s.gst && <>GSTIN {s.gst}</>}
                      {s.gst && s.fssai && " · "}
                      {s.fssai && <>FSSAI Lic. {s.fssai}</>}
                    </p>
                  )}
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-toffee">{taxInvoice ? "Tax invoice" : "Invoice"}</p>
                <p className="mt-1 font-serif text-[24px] font-[460] leading-tight tabular-nums">{invoiceNo}</p>
                <dl className="mt-2 grid grid-cols-[auto_auto] justify-start gap-x-4 gap-y-0.5 text-[12px] text-ink/65 sm:justify-end">
                  <dt>Invoice date</dt><dd className="font-semibold text-ink tabular-nums">{date(issued)}</dd>
                  <dt>Order no.</dt><dd className="font-semibold text-ink tabular-nums">{o.orderNo}</dd>
                  <dt>Order date</dt><dd className="tabular-nums">{date(o.createdAt)}, {time(o.createdAt)}</dd>
                  <dt>Place of supply</dt><dd>{(a.state as string) || "Telangana"}</dd>
                </dl>
              </div>
            </header>

            {/* ---------- parties ---------- */}
            <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-ink/10 bg-ink/10 text-[13px] sm:grid-cols-2">
              <div className="bg-surface p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-toffee">Billed to</p>
                <p className="mt-1.5 font-semibold">{o.customer.name}</p>
                <p className="text-ink/65">{o.customer.mobile}</p>
                <p className="break-all text-ink/65">{o.customer.email}</p>
              </div>
              <div className="bg-surface p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-toffee">Shipped to</p>
                <p className="mt-1.5 font-semibold">{a.name}{a.mobile ? ` · ${a.mobile}` : ""}</p>
                <p className="leading-relaxed text-ink/65">
                  {[a.house, a.street, a.area, a.city, a.district, a.state].filter(Boolean).join(", ")}
                  {a.pincode ? ` – ${a.pincode}` : ""}
                </p>
                {a.landmark && <p className="text-ink/55">Landmark: {a.landmark}</p>}
              </div>
            </div>

            {/* ---------- items ---------- */}
            <div className="mt-8 overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b-2 border-ink text-left text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink/70">
                    <th className="w-8 py-2.5 pr-2">#</th>
                    <th className="py-2.5 pr-2">Item</th>
                    <th className="hidden py-2.5 pr-2 sm:table-cell">HSN</th>
                    <th className="py-2.5 pr-2 text-right">Qty</th>
                    <th className="hidden py-2.5 pr-2 text-right sm:table-cell">Rate</th>
                    <th className="py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {o.items.map((i, k) => (
                    <tr key={k} className="border-b border-ink/10 align-top">
                      <td className="py-3 pr-2 tabular-nums text-ink/50">{k + 1}</td>
                      <td className="py-3 pr-2">
                        <p className="font-semibold">{i.name} ice cream</p>
                        <p className="text-[12px] text-ink/55">{i.variantLabel}<span className="sm:hidden"> · {inr(i.price)} each · HSN 2105</span></p>
                      </td>
                      <td className="hidden py-3 pr-2 tabular-nums text-ink/60 sm:table-cell">2105</td>
                      <td className="py-3 pr-2 text-right tabular-nums">{i.qty}</td>
                      <td className="hidden py-3 pr-2 text-right tabular-nums sm:table-cell">{inr(i.price)}</td>
                      <td className="py-3 text-right font-semibold tabular-nums">{inr(i.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ---------- totals ---------- */}
            <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_280px]">
              <div className="text-[12.5px]">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-toffee">Amount in words</p>
                <p className="mt-1 font-semibold leading-relaxed">{amountInWords(o.total)}</p>
                <p className="mt-4 text-[10.5px] font-bold uppercase tracking-[0.2em] text-toffee">Payment</p>
                <p className="mt-1 text-ink/70">
                  {o.paymentMethod === "cod" ? "Paid in cash on delivery" : <>{refunded ? o.paymentStatus.replace(/_/g, " ") : "Paid online"} via Razorpay</>}
                  {o.paidAt && <> on {date(o.paidAt)}, {time(o.paidAt)}</>}
                </p>
                {o.razorpayPaymentId && <p className="break-all text-ink/55">Ref: {o.razorpayPaymentId}</p>}
              </div>
              <dl className="space-y-1.5 text-[13px]">
                <div className="flex justify-between"><dt className="text-ink/65">Subtotal</dt><dd className="tabular-nums">{inr(o.subtotal)}</dd></div>
                {!!o.discount && <div className="flex justify-between"><dt className="text-ink/65">Discount{o.couponCode ? ` (${o.couponCode})` : ""}</dt><dd className="tabular-nums">− {inr(o.discount)}</dd></div>}
                {!!o.tax && taxInvoice && halfRate > 0 ? (
                  <>
                    <div className="flex justify-between text-[12px] text-ink/55"><dt>CGST {halfRate}% on items (incl.)</dt><dd className="tabular-nums">{inr(o.tax / 2)}</dd></div>
                    <div className="flex justify-between text-[12px] text-ink/55"><dt>SGST {halfRate}% on items (incl.)</dt><dd className="tabular-nums">{inr(o.tax / 2)}</dd></div>
                  </>
                ) : (
                  !!o.tax && <div className="flex justify-between text-[12px] text-ink/55"><dt>Taxes included in items</dt><dd className="tabular-nums">{inr(o.tax)}</dd></div>
                )}
                {deliveryBillLines(o).map((l) =>
                  l.key === "gst" && taxInvoice ? (
                    <div key={l.key}>
                      <div className="flex justify-between"><dt className="text-ink/65">CGST {(o.charges?.gstPercent ?? 0) / 2}% on delivery</dt><dd className="tabular-nums">{inr2(l.amount / 2)}</dd></div>
                      <div className="flex justify-between"><dt className="text-ink/65">SGST {(o.charges?.gstPercent ?? 0) / 2}% on delivery</dt><dd className="tabular-nums">{inr2(l.amount / 2)}</dd></div>
                    </div>
                  ) : (
                    <div key={l.key}>
                      <div className="flex justify-between"><dt className="text-ink/65">{l.label}{l.key !== "gst" && taxInvoice ? " (SAC 996813)" : ""}</dt><dd className="tabular-nums">{l.free ? "Free" : inr(l.amount)}</dd></div>
                      {l.note && <p className="text-[11px] text-ink/50">{l.note}</p>}
                    </div>
                  )
                )}
                <div className="mt-2 flex items-baseline justify-between rounded-lg bg-ink px-3.5 py-2.5 text-butter">
                  <dt className="text-[12px] font-bold uppercase tracking-[0.16em]">Total paid</dt>
                  <dd className="font-serif text-[22px] font-[460] tabular-nums">{inr(o.total)}</dd>
                </div>
              </dl>
            </div>

            {/* ---------- sign-off ---------- */}
            <div className="mt-10 flex flex-col-reverse justify-between gap-8 border-t border-dashed border-ink/25 pt-8 sm:flex-row sm:items-end">
              <div className="max-w-sm text-[11.5px] leading-relaxed text-ink/55">
                <p className="hand text-[24px] leading-none text-toffee">thank you for choosing us!</p>
                <p className="mt-3">Keep frozen at −18 °C or below. Once thawed, do not refreeze.</p>
                <p>This is a computer-generated invoice for an online order.</p>
                <p>Questions? Call {s.company.phone} or write to {s.company.email}.</p>
              </div>
              <div className="relative w-[230px] self-end text-center">
                {stamp && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={stamp} alt="" className="pointer-events-none absolute -left-[92px] bottom-2 w-[104px] -rotate-[12deg] opacity-90 mix-blend-multiply sm:-left-[124px] sm:w-[128px]" />
                )}
                <p className="text-[11px] text-ink/55">For {company}</p>
                <div className={sealed ? "relative mt-1 grid place-items-end justify-center" : "relative mt-1 grid h-16 place-items-end justify-center"}>
                  {sealed ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={sealed} alt="Company stamp and authorised signature" className="relative -mb-2 w-[210px] -rotate-[4deg] mix-blend-multiply" />
                  ) : signature && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={signature} alt="Authorised signature" className="relative h-14 w-auto object-contain" />
                  )}
                </div>
                <div className="border-t border-ink/60 pt-1.5 text-[11px] font-bold uppercase tracking-[0.18em]">Authorised signatory</div>
              </div>
            </div>
          </div>
        </article>
        <p className="mt-5 text-center text-[12.5px] text-ink/50 print:hidden">Tip: choose “Save as PDF” in the print window to keep a copy.</p>
      </div>
    </section>
  );
}
