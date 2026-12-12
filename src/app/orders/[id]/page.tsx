import { notFound } from "next/navigation";
import { loadOrderFor } from "@/lib/order-access";
import { OrderView } from "@/components/OrderView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your order", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string }> }) {
  const id = (await params).id;
  const k = (await searchParams).k;
  const r = await loadOrderFor(id, k);
  if (!r) notFound();
  const invoiceHref = r.owner ? `/account/orders/${id}/invoice` : `/orders/${id}/invoice${k ? `?k=${encodeURIComponent(k)}` : ""}`;
  return (
    <section className="paper min-h-screen pb-28 pt-32 md:pt-36">
      <div className="container-x">
        <OrderView o={r.order} owner={r.owner} invoiceHref={invoiceHref} />
      </div>
    </section>
  );
}
