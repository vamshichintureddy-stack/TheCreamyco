import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/http";
import { Order } from "@/lib/models";
import { PageTitle, Pill, th, td } from "@/components/admin/ui";
import { DateFilter } from "@/components/admin/DateFilter";
import { istRange } from "@/lib/ist";
import { inr } from "@/lib/site";
import { Suspense } from "react";

export const metadata = { title: "Payments" };
const STATES = [["", "All"], ["paid", "Paid"], ["pending", "Not finished"], ["cod_pending", "Cash to collect"], ["failed", "Failed"], ["refund_initiated", "Refund started"], ["refunded", "Refunded"]];

export default async function Payments({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  try { await requireAdmin("payments"); } catch { redirect("/admin"); }
  const sp = await searchParams;
  const range = istRange(sp.from, sp.to);
  const f: Record<string, unknown> = range ? { createdAt: range } : {};
  if (STATES.some(([v]) => v && v === sp.status)) f.paymentStatus = sp.status;
  const [rows, sums] = await Promise.all([
    Order.find(f).sort({ createdAt: -1 }).limit(300).select("orderNo customer total paymentStatus paymentMethod razorpayPaymentId razorpayOrderId paidAt createdAt channel").lean(),
    Order.aggregate([{ $match: range ? { createdAt: range } : {} }, { $group: { _id: { s: "$paymentStatus", m: { $cond: [{ $eq: ["$paymentMethod", "cod"] }, "cash", "online"] } }, sum: { $sum: "$total" }, n: { $sum: 1 } } }]),
  ]);
  const get = (s: string, m?: string) => sums.filter((x) => x._id.s === s && (!m || x._id.m === m)).reduce((a, x) => ({ sum: a.sum + x.sum, n: a.n + x.n }), { sum: 0, n: 0 });
  const tiles: [string, { sum: number; n: number }][] = [["Received online", get("paid", "online")], ["Cash received", get("paid", "cash")], ["Cash to collect", get("cod_pending")], ["Refunded or refunding", { sum: get("refunded").sum + get("refund_initiated").sum, n: get("refunded").n + get("refund_initiated").n }]];
  const q = (s: string) => `?${new URLSearchParams(Object.entries({ from: sp.from, to: sp.to, status: s }).filter(([, v]) => v) as [string, string][])}`;
  return (
    <div>
      <PageTitle title="Payments" sub="Online payments count as paid only after Razorpay's confirmation has been checked by the server."><Suspense><DateFilter /></Suspense></PageTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{tiles.map(([l, v]) => <div key={l} className="rounded-2xl bg-card p-4"><p className="text-[12.5px] font-semibold text-navy/55">{l}</p><p className="mt-1 text-[24px] font-extrabold tabular-nums">{inr(v.sum)}</p><p className="text-[12px] text-navy/50">{v.n} order{v.n === 1 ? "" : "s"}</p></div>)}</div>
      <div className="my-5 flex flex-wrap gap-2">{STATES.map(([v, l]) => <Link key={v} href={q(v)} className={(sp.status ?? "") === v ? "btn-primary !px-4 !py-2" : "btn-ghost !px-4 !py-2"}>{l}</Link>)}</div>
      <div className="overflow-x-auto rounded-2xl bg-card">
        <table className="w-full min-w-[820px] text-sm">
          <thead><tr>{["Order", "Customer", "Amount", "How", "Status", "Razorpay payment", "Paid on"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={String(o._id)} className="border-t border-[#f1eae0]">
                <td className={td}><Link href={`/admin/orders/${o._id}`} className="font-bold hover:underline">{o.orderNo}</Link>{o.channel === "wholesale" && <span className="ml-2"><Pill v="wholesale" /></span>}</td>
                <td className={td}>{o.customer?.name}</td>
                <td className={`${td} font-bold tabular-nums`}>{inr(o.total ?? 0)}</td>
                <td className={td}>{o.paymentMethod === "cod" ? "Cash" : "Online"}</td>
                <td className={td}><Pill v={o.paymentStatus} /></td>
                <td className={`${td} font-mono text-xs`}>{o.razorpayPaymentId ?? "—"}</td>
                <td className={`${td} whitespace-nowrap text-xs`}>{o.paidAt ? new Date(o.paidAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "—"}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="p-10 text-center text-navy/50">No payments here.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
