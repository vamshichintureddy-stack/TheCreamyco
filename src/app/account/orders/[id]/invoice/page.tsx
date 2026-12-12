import { notFound } from "next/navigation";
import { loadOrderFor } from "@/lib/order-access";
import { getSettings } from "@/lib/settings";
import { InvoiceDoc } from "@/components/InvoiceDoc";
import { INVOICE_STATES } from "@/components/OrderView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice", robots: { index: false } };

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const r = await loadOrderFor(id);
  // An invoice exists only once Razorpay's payment has been verified on the server.
  if (!r || !INVOICE_STATES.includes(r.order.paymentStatus)) notFound();
  return <InvoiceDoc o={r.order} s={await getSettings()} backHref={`/account/orders/${id}`} />;
}
