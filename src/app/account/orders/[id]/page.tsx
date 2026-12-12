import { notFound } from "next/navigation";
import { loadOrderFor } from "@/lib/order-access";
import { OrderView } from "@/components/OrderView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order details", robots: { index: false } };

export default async function AccountOrder({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const r = await loadOrderFor(id);
  if (!r) notFound();
  return (
    <section className="paper min-h-screen pb-28 pt-32 md:pt-36">
      <div className="container-x">
        <OrderView o={r.order} owner={r.owner} invoiceHref={`/account/orders/${id}/invoice`} />
      </div>
    </section>
  );
}
