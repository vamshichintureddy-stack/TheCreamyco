import { notFound } from "next/navigation";
import { loadOrderFor } from "@/lib/order-access";
import { getSettings } from "@/lib/settings";
import { InvoiceDoc } from "@/components/InvoiceDoc";
import { INVOICE_STATES } from "@/components/OrderView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice", robots: { index: false } };

/** Guest invoice: the same private access key as the order page. */
export default async function GuestInvoice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string }> }) {
  const id = (await params).id;
  const k = (await searchParams).k;
  const r = await loadOrderFor(id, k);
  if (!r || !INVOICE_STATES.includes(r.order.paymentStatus)) notFound();
  return <InvoiceDoc o={r.order} s={await getSettings()} backHref={`/orders/${id}${k ? `?k=${encodeURIComponent(k)}` : ""}`} />;
}
