import { connectDB } from "@/lib/db";
import { Notification } from "@/lib/models";
import { requireAdmin } from "@/lib/http";
import { redirect } from "next/navigation";
import { PageTitle, Pill, th, td } from "@/components/admin/ui";
import { RetryButton } from "@/components/admin/RetryButton";

export const metadata = { title: "Notifications" };

export default async function Notifications() {
  try { await requireAdmin("notifications"); } catch { redirect("/admin"); }
  await connectDB();
  const list = await Notification.find().sort({ createdAt: -1 }).limit(200).select("-payload").lean();
  return (
    <div>
      <PageTitle title="Notification log" sub="'sent' = accepted by the provider. 'delivered'/'read' only appear when WhatsApp confirms delivery. Failed messages retry automatically (up to 5 attempts) via the scheduled job." />
      <div className="overflow-x-auto rounded-2xl border border-navy/10 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ivory/60"><tr>{["When", "Channel", "To", "Template / subject", "Status", "Attempts", "Error", ""].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {list.map((n) => (
              <tr key={String(n._id)} className="border-t border-navy/5">
                <td className={`${td} whitespace-nowrap text-xs`}>{new Date(n.createdAt as unknown as string).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "short", timeStyle: "short" })}</td>
                <td className={td}>{n.channel}</td>
                <td className={`${td} text-xs`}>{n.to}</td>
                <td className={`${td} text-xs`}>{n.subject || n.template}</td>
                <td className={td}><Pill v={n.status} /></td>
                <td className={td}>{n.attempts}</td>
                <td className={`${td} max-w-xs text-xs text-red-700`}>{n.error}</td>
                <td className={td}>{["failed", "skipped"].includes(n.status as string) && <RetryButton id={String(n._id)} />}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={8} className="p-8 text-center text-navy/50">No notifications yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
