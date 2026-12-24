import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/http";
import { AuditLog } from "@/lib/models";
import { PageTitle, th, td } from "@/components/admin/ui";

export const metadata = { title: "Activity log" };
const PER = 50;

export default async function Activity({ searchParams }: { searchParams: Promise<{ page?: string; entity?: string }> }) {
  try { await requireAdmin("audit"); } catch { redirect("/admin"); }
  const sp = await searchParams;
  const page = Math.max(1, Math.min(1000, Number(sp.page) || 1));
  const f = sp.entity ? { entity: String(sp.entity) } : {};
  const [rows, total, entities] = await Promise.all([AuditLog.find(f).sort({ createdAt: -1 }).skip((page - 1) * PER).limit(PER).lean(), AuditLog.countDocuments(f), AuditLog.distinct("entity")]);
  const href = (p: number, e = sp.entity) => `?${new URLSearchParams({ page: String(p), ...(e ? { entity: e } : {}) })}`;
  return (
    <div>
      <PageTitle title="Activity log" sub="Who changed what in the admin, and when. This list can't be edited." />
      <div className="mb-4 flex flex-wrap gap-2"><Link href="?" className={!sp.entity ? "btn-primary !px-4 !py-2" : "btn-ghost !px-4 !py-2"}>Everything</Link>{(entities as string[]).filter(Boolean).map((e) => <Link key={e} href={href(1, e)} className={`capitalize ${sp.entity === e ? "btn-primary !px-4 !py-2" : "btn-ghost !px-4 !py-2"}`}>{e}</Link>)}</div>
      <div className="overflow-x-auto rounded-2xl bg-card">
        <table className="w-full min-w-[760px] text-sm">
          <thead><tr>{["When", "Who", "What", "Details", "From"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r._id)} className="border-t border-[#f1eae0]">
                <td className={`${td} whitespace-nowrap`}>{new Date(r.createdAt as unknown as string).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</td>
                <td className={td}>{r.actorEmail}</td>
                <td className={td}><b className="capitalize">{String(r.action).replace(/[-_]/g, " ")}</b> <span className="text-navy/55">{r.entity}</span></td>
                <td className={`${td} max-w-md break-words text-xs text-navy/60`}>{r.meta ? JSON.stringify(r.meta).replace(/[{}"[\]]/g, " ").slice(0, 260) : r.entityId}</td>
                <td className={`${td} text-xs text-navy/50`}>{r.ip}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="p-10 text-center text-navy/50">Nothing recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm"><span>{total} entries</span><span className="flex gap-2">{page > 1 && <Link className="btn-ghost !py-2" href={href(page - 1)}>Newer</Link>}{page * PER < total && <Link className="btn-ghost !py-2" href={href(page + 1)}>Older</Link>}</span></div>
    </div>
  );
}
