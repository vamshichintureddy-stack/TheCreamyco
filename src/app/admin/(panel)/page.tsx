import Link from "next/link";
import { Suspense } from "react";
import { connectDB } from "@/lib/db";
import { Enquiry, Order, Product, TradeAccount, User } from "@/lib/models";
import { inr } from "@/lib/site";
import { istStart } from "@/lib/ist";
import { PageTitle, Pill } from "@/components/admin/ui";
import { DateFilter } from "@/components/admin/DateFilter";
import { FadeIn, RevenueBars } from "@/components/admin/OverviewParts";
import { IndianRupee, CalendarCheck, BellRing, Banknote, ShoppingBag, BadgeCheck, Hourglass, XCircle, IceCreamCone, Store, Boxes, PackageX, Inbox, CreditCard } from "lucide-react";

export const metadata = { title: "Overview" };

// Money that counts as sales: paid online, or cash already collected.
const salesSince = (from: Date) => Order.aggregate([{ $match: { paymentStatus: "paid", paidAt: { $gte: from } } }, { $group: { _id: null, sum: { $sum: "$total" }, n: { $sum: 1 } } }]);

export default async function Overview({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  const sp = await searchParams;
  await connectDB();
  const range: Record<string, Date> = {};
  if (sp.from) range.$gte = new Date(sp.from + "T00:00:00+05:30");
  if (sp.to) range.$lte = new Date(sp.to + "T23:59:59+05:30");
  const f = Object.keys(range).length ? { createdAt: range } : {};
  const today = istStart();
  // Orders that count: anything except unfinished or failed payments and cancellations.
  const real = { ...f, paymentStatus: { $in: ["paid", "cod_pending"] as ("paid" | "cod_pending")[] }, status: { $ne: "Cancelled" as const } };
  const since14 = new Date(today.getTime() - 13 * 86400_000);

  const [total, todayCount, paid, pending, cancelled, revenueAgg, pendingAmt, products, lowStock, newEnq, recentCustomers, recentOrders, daily, codAgg, toAccept, todaySales, monthSales, wholesaleN, retailN, openOrders, newDistributors, newRetailers, best] = await Promise.all([
    Order.countDocuments(f),
    Order.countDocuments({ createdAt: { $gte: today } }),
    Order.countDocuments({ ...f, paymentStatus: "paid" }),
    Order.countDocuments({ ...f, paymentStatus: "pending" }),
    Order.countDocuments({ ...f, status: "Cancelled" }),
    Order.aggregate([{ $match: { ...f, paymentStatus: { $in: ["paid", "refund_initiated", "refunded"] }, $or: [{ razorpayPaymentId: { $exists: true } }, { paymentMethod: "cod" }] } }, { $group: { _id: null, sum: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$total", 0] } } } }]),
    Order.aggregate([{ $match: { ...f, paymentStatus: "pending" } }, { $group: { _id: null, sum: { $sum: "$total" } } }]),
    Product.countDocuments({ status: { $ne: "archived" } }),
    Product.aggregate([{ $match: { status: "active", isPlaceholder: { $ne: true } } }, { $unwind: "$variants" }, { $match: { $expr: { $lte: ["$variants.stock", "$variants.lowStockThreshold"] } } }, { $project: { name: 1, "variants.label": 1, "variants.stock": 1 } }, { $limit: 10 }]),
    Enquiry.countDocuments({ status: "New" }),
    User.find({ role: "customer" }).sort({ createdAt: -1 }).limit(6).select("name email mobile createdAt").lean(),
    Order.find(f).sort({ createdAt: -1 }).limit(8).select("orderNo customer total status paymentStatus paymentMethod address.area address.pincode createdAt").lean(),
    Order.aggregate([
      { $match: { paymentStatus: "paid", paidAt: { $gte: since14 } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$paidAt", timezone: "Asia/Kolkata" } }, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
    ]),
    Order.aggregate([{ $match: { paymentStatus: "cod_pending", status: { $ne: "Cancelled" } } }, { $group: { _id: null, sum: { $sum: "$total" }, n: { $sum: 1 } } }]),
    Order.countDocuments({ status: { $in: ["Order Placed", "Payment Confirmed"] }, paymentStatus: { $in: ["paid", "cod_pending"] } }),
    salesSince(today),
    salesSince(istStart("month")),
    Order.countDocuments({ ...real, channel: "wholesale" }),
    Order.countDocuments({ ...real, channel: { $ne: "wholesale" } }),
    Order.countDocuments({ ...f, paymentStatus: { $in: ["paid", "cod_pending"] }, status: { $nin: ["Delivered", "Cancelled"] } }),
    TradeAccount.countDocuments({ kind: "distributor", status: "pending" }),
    TradeAccount.countDocuments({ kind: "retailer", status: "pending" }),
    Order.aggregate([{ $match: real }, { $unwind: "$items" }, { $group: { _id: "$items.name", units: { $sum: "$items.qty" }, sum: { $sum: "$items.lineTotal" } } }, { $sort: { units: -1, sum: -1 } }, { $limit: 6 }]),
  ]);
  const revenue = revenueAgg[0]?.sum ?? 0;
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(since14.getTime() + i * 86400_000 + 5.5 * 3600_000).toISOString().slice(0, 10);
    const row = daily.find((x) => x._id === d);
    return { d, revenue: row?.revenue ?? 0, orders: row?.orders ?? 0 };
  });
  const max = Math.max(1, ...days.map((d) => d.revenue));

  const codToCollect = codAgg[0]?.sum ?? 0;
  const codCount = codAgg[0]?.n ?? 0;

  const orderWord = (n = 0) => `${n} order${n === 1 ? "" : "s"}`;
  const tiles = [
    { l: "Today's sales", v: inr(todaySales[0]?.sum ?? 0), sub: orderWord(todaySales[0]?.n), Icon: IndianRupee, tone: "from-[#5a22b8] to-[#220b4e] text-white", big: true },
    { l: "This month's sales", v: inr(monthSales[0]?.sum ?? 0), sub: orderWord(monthSales[0]?.n), Icon: IndianRupee, tone: "from-[#6a35d0] to-[#3a1285] text-white", big: true },
    { l: "Pending orders", v: openOrders, sub: "not delivered yet", Icon: Hourglass, tone: "bg-amber-50 text-amber-700", href: "/admin/orders" },
    { l: "New distributor applications", v: newDistributors, sub: newRetailers ? `and ${newRetailers} from retailers` : undefined, Icon: Store, tone: "bg-emerald-50 text-emerald-700", href: "/admin/trade" },
    { l: "Wholesale orders", v: wholesaleN, Icon: Boxes, tone: "bg-indigo-50 text-indigo-700", href: "/admin/orders" },
    { l: "Retail orders", v: retailN, Icon: ShoppingBag, tone: "bg-sky-50 text-sky-700", href: "/admin/orders" },
    { l: "All sales in these dates", v: inr(revenue), Icon: IndianRupee, tone: "bg-emerald-50 text-emerald-700" },
    { l: "Today's orders", v: todayCount, Icon: CalendarCheck, tone: "bg-sky-50 text-sky-700" },
    { l: "New · to accept", v: toAccept, Icon: BellRing, tone: "bg-violet-50 text-violet-700", href: "/admin/orders" },
    { l: "Cash to collect", v: inr(codToCollect), sub: `${codCount} COD order${codCount === 1 ? "" : "s"}`, Icon: Banknote, tone: "bg-orange-50 text-orange-700" },
    { l: "Total orders", v: total, Icon: ShoppingBag, tone: "bg-indigo-50 text-indigo-700" },
    { l: "Paid orders", v: paid, Icon: BadgeCheck, tone: "bg-emerald-50 text-emerald-700" },
    { l: "Awaiting online payment", v: pending, sub: inr(pendingAmt[0]?.sum ?? 0), Icon: Hourglass, tone: "bg-amber-50 text-amber-700" },
    { l: "Cancelled", v: cancelled, Icon: XCircle, tone: "bg-rose-50 text-rose-700" },
    { l: "Products", v: products, Icon: IceCreamCone, tone: "bg-fuchsia-50 text-fuchsia-700", href: "/admin/products" },
    { l: "Low stock", v: lowStock.length, Icon: PackageX, tone: "bg-red-50 text-red-700", href: "/admin/inventory" },
    { l: "New enquiries", v: newEnq, Icon: Inbox, tone: "bg-teal-50 text-teal-700", href: "/admin/enquiries" },
  ];
  const panel = "rounded-2xl bg-card p-5 md:p-6";

  return (
    <div>
      <PageTitle title="Overview" sub="Live figures from your database. Revenue counts verified payments and collected cash only.">
        <Suspense><DateFilter /></Suspense>
      </PageTitle>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {tiles.map((t, i) => {
          const inner = (
            <FadeIn delay={i * 0.035} className={`group h-full rounded-2xl p-4 transition hover:-translate-y-0.5 ${t.big ? `bg-gradient-to-br ${t.tone} shadow-[0_14px_30px_-14px_rgba(90,34,184,0.7)] col-span-2` : "bg-card"}`}>
              <div className="flex items-start justify-between gap-2">
                <p className={`text-[12px] font-semibold ${t.big ? "text-white/75" : "text-navy/55"}`}>{t.l}</p>
                <span className={`grid size-8 place-items-center rounded-lg ${t.big ? "bg-white/15" : t.tone}`}><t.Icon size={16} /></span>
              </div>
              <p className={`mt-2 font-extrabold tabular-nums tracking-tight ${t.big ? "text-[32px]" : "text-[24px]"}`}>{t.v}</p>
              {t.sub && <p className={`text-[11.5px] ${t.big ? "text-white/70" : "text-navy/45"}`}>{t.sub}</p>}
            </FadeIn>
          );
          return t.href ? <Link key={t.l} href={t.href} className={t.big ? "col-span-2" : ""}>{inner}</Link> : <div key={t.l} className={t.big ? "col-span-2" : ""}>{inner}</div>;
        })}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className={panel}>
          <div className="flex items-baseline justify-between">
            <p className="font-bold">Revenue · last 14 days</p>
            <p className="text-[13px] font-semibold tabular-nums text-navy/55">{inr(days.reduce((s, d) => s + d.revenue, 0))}</p>
          </div>
          <RevenueBars days={days} max={max} />
        </div>
        <div className={panel}>
          <div className="flex items-center justify-between"><p className="font-bold">Low-stock products</p><Link href="/admin/inventory" className="text-[13px] font-semibold text-[#5a22b8] hover:underline">Inventory</Link></div>
          {lowStock.length ? (
            <ul className="mt-4 space-y-2.5 text-sm">
              {lowStock.map((p, i) => <li key={i} className="flex items-center justify-between gap-2"><span className="truncate">{p.name} · <span className="text-navy/55">{p.variants.label}</span></span><Pill v={`${p.variants.stock} left`} /></li>)}
            </ul>
          ) : <p className="mt-4 text-sm text-navy/50">All stocked up.</p>}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className={panel}>
          <div className="flex items-center justify-between"><p className="font-bold">Recent orders</p><Link href="/admin/orders" className="text-[13px] font-semibold text-[#5a22b8] hover:underline">All orders</Link></div>
          <ul className="mt-3 divide-y divide-[#f1eae0]">
            {recentOrders.map((o) => (
              <li key={String(o._id)}>
                <Link href={`/admin/orders/${o._id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-[#faf7ff]">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${o.paymentMethod === "cod" ? "bg-orange-50 text-orange-700" : "bg-sky-50 text-sky-700"}`}>{o.paymentMethod === "cod" ? <Banknote size={16} /> : <CreditCard size={16} />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">{o.orderNo}</span>
                    <span className="block truncate text-xs text-navy/50">{o.customer?.name} · {[o.address?.area, o.address?.pincode].filter(Boolean).join(" ")}</span>
                  </span>
                  <span className="hidden sm:block"><Pill v={o.status} /></span>
                  <span className="w-20 text-right text-sm font-bold tabular-nums">{inr(o.total ?? 0)}</span>
                </Link>
              </li>
            ))}
            {!recentOrders.length && <li className="py-6 text-sm text-navy/50">No orders yet.</li>}
          </ul>
        </div>
        <div className={panel}>
          <p className="font-bold">Best-selling flavours</p>
          {best.length ? (
            <ol className="mb-8 mt-4 space-y-3 text-sm">
              {best.map((b) => (
                <li key={b._id}>
                  <div className="flex justify-between gap-3"><span className="font-semibold">{b._id}</span><span className="tabular-nums text-navy/60">{b.units} sold, {inr(b.sum)}</span></div>
                  <span className="mt-1.5 block h-1.5 rounded-full bg-[#f1eae0]"><span className="block h-full rounded-full bg-[#6a35d0]" style={{ width: `${(b.units / best[0].units) * 100}%` }} /></span>
                </li>
              ))}
            </ol>
          ) : <p className="mb-8 mt-4 text-sm text-navy/50">Your best sellers show here after the first orders.</p>}
          <p className="font-bold">Recent customers</p>
          <ul className="mt-4 space-y-3 text-sm">
            {recentCustomers.map((c) => (
              <li key={String(c._id)} className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f4eadb] text-[12px] font-bold text-[#5a22b8]">{(c.name || "?").split(/\s+/).map((w: string) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                <span className="min-w-0"><b className="block truncate">{c.name}</b><span className="block truncate text-xs text-navy/50">{c.email} · {c.mobile}</span></span>
              </li>
            ))}
            {!recentCustomers.length && <li className="text-navy/50">No customers yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
