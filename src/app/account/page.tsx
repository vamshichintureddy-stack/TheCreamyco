import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { connectDB, plain } from "@/lib/db";
import { Address, Order } from "@/lib/models";
import { AccountDashboard } from "@/components/account/AccountDashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Account", robots: { index: false } };

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account");
  await connectDB();
  const [orders, addresses] = await Promise.all([
    Order.find({ user: user.id }).sort({ createdAt: -1 }).limit(50).select("orderNo status paymentStatus total createdAt items zone").lean(),
    Address.find({ user: user.id }).sort({ updatedAt: -1 }).lean(),
  ]);
  return (
    <section className="paper"><div className="container-x min-h-screen pb-24 pt-28 md:pt-32">
      <AccountDashboard user={user} orders={plain(orders)} addresses={plain(addresses)} />
    </div>
    </section>
  );
}
