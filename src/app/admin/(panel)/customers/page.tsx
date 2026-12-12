import { connectDB } from "@/lib/db";
import { Order, User } from "@/lib/models";
import { requireAdmin } from "@/lib/http";
import { redirect } from "next/navigation";
import { PageTitle, Pill, th, td } from "@/components/admin/ui";
import { inr } from "@/lib/site";

export const metadata = { title: "Customers" };

export default async function Customers() {
  try { await requireAdmin("customers"); } catch { redirect("/admin"); }
  await connectDB();
  const users = await User.find({ role: "customer" }).sort({ createdAt: -1 }).limit(300).select("name email mobile emailVerified mobileVerified createdAt lastLoginAt").lean();
  const stats = await Order.aggregate([{ $match: { paymentStatus: "paid", user: { $in: users.map((u) => u._id) } } }, { $group: { _id: "$user", orders: { $sum: 1 }, spent: { $sum: "$total" } } }]);
  const map = new Map(stats.map((s) => [String(s._id), s]));
  return (
    <div>
      <PageTitle title="Customers" sub={`${users.length} registered customers (latest 300).`} />
      <div className="overflow-x-auto rounded-2xl border border-navy/10 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ivory/60"><tr>{["Name", "Contact", "Verified", "Paid orders", "Spent", "Joined"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {users.map((u) => {
              const s = map.get(String(u._id));
              return (
                <tr key={String(u._id)} className="border-t border-navy/5">
                  <td className={td}><b>{u.name}</b></td>
                  <td className={`${td} text-xs`}>{u.email}<br />{u.mobile}</td>
                  <td className={td}><Pill v={u.emailVerified ? "email ✓" : "email ✗"} /> <Pill v={u.mobileVerified ? "mobile ✓" : "mobile ✗"} /></td>
                  <td className={td}>{s?.orders ?? 0}</td>
                  <td className={td}>{inr(s?.spent ?? 0)}</td>
                  <td className={`${td} text-xs`}>{new Date(u.createdAt as unknown as string).toLocaleDateString("en-IN")}</td>
                </tr>
              );
            })}
            {!users.length && <tr><td colSpan={6} className="p-8 text-center text-navy/50">No customers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
