import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { plain } from "@/lib/db";
import { Order } from "@/lib/models";
import { getSettings } from "@/lib/settings";
import { getTradeSession, wholesaleItems } from "@/lib/trade";
import { TradePortal } from "@/components/trade/TradePortal";

export const dynamic = "force-dynamic";
export const metadata = { title: "Trade Account", robots: { index: false } };

export default async function TradePage() {
  const s = await getTradeSession();
  if (!s) {
    if (!(await getSessionUser())) redirect("/trade/login");
    return (
      <section className="container-x min-h-[70vh] pb-24 pt-36 text-center">
        <h1 className="mx-auto max-w-xl text-[clamp(2rem,4vw,3rem)] font-medium leading-tight">This account doesn&apos;t have trade access.</h1>
        <p className="mx-auto mt-4 max-w-lg text-[16px] leading-relaxed text-ink/65">Trade accounts open once we approve an application. If yours is under review or on hold, you can check it below.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/retailer-registration" className="btn-primary">Apply for a trade account</Link>
          <Link href="/application-status" className="btn-ghost">Check my application</Link>
        </div>
      </section>
    );
  }
  const [items, orders, settings] = await Promise.all([
    wholesaleItems(s.account._id),
    Order.find({ user: s.user.id, "trade.account": s.account._id }).sort({ createdAt: -1 }).limit(100).select("orderNo status paymentStatus total createdAt items").lean(),
    getSettings(),
  ]);
  const { _id, applicationId, kind, fullName, businessName, mobile, email, city, area, pincode, businessType, gst, address, allowPayOnDelivery } = s.account;
  return (
    <section className="container-x min-h-screen pb-28 pt-28 md:pt-36">
      <TradePortal account={{ _id, applicationId, kind, fullName, businessName, mobile, email, city, area, pincode, businessType, gst, address, allowPayOnDelivery }} items={items.map(({ retail: _r, ...i }) => i)} orders={plain(orders)} minUnits={settings.wholesale.minUnits} />
    </section>
  );
}
