"use client";
import { useCallback, useEffect, useState } from "react";
import { Loader2, Star, Trash2 } from "lucide-react";
import { api, PageTitle, Pill, toast } from "@/components/admin/ui";

type R = { _id: string; productName?: string; name: string; rating: number; text: string; photos: string[]; status: string; createdAt: string; order: string };
const TABS = [["pending", "To check"], ["approved", "On the website"], ["rejected", "Rejected"], ["", "All"]];

export default function Reviews() {
  const [tab, setTab] = useState("pending");
  const [rows, setRows] = useState<R[] | null>(null);
  const load = useCallback(() => {
    setRows(null);
    api<{ items: R[] }>(`/api/admin/r/reviews${tab ? `?status=${tab}` : ""}`).then((r) => setRows(r.items)).catch((e) => { toast(e.message, "error"); setRows([]); });
  }, [tab]);
  useEffect(load, [load]);
  const set = async (id: string, status: string) => {
    try { await api(`/api/admin/r/reviews/${id}`, "PUT", { status }); toast(status === "approved" ? "Published on the website" : "Rejected"); load(); } catch (e) { toast((e as Error).message, "error"); }
  };
  return (
    <div>
      <PageTitle title="Customer reviews" sub="Every review comes from a delivered order. Nothing appears on the website until you approve it." />
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={tab === k ? "btn-primary !py-2.5" : "btn-ghost !py-2.5"}>{l}</button>)}
      </div>
      {!rows ? <Loader2 className="animate-spin" /> : !rows.length ? <p className="rounded-2xl bg-card p-10 text-center text-navy/55">No reviews here.</p> : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {rows.map((r) => (
            <li key={r._id} className="flex flex-col rounded-2xl bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-bold">{r.name}</p><p className="text-[13px] text-navy/55">{r.productName}, {new Date(r.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}</p></div>
                <Pill v={r.status} />
              </div>
              <p className="mt-2 flex gap-0.5 text-[#e08a00]" aria-label={`${r.rating} stars`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={15} className={n <= r.rating ? "fill-current" : "opacity-30"} />)}</p>
              <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed">{r.text}</p>
              {r.photos.length > 0 && <div className="mt-3 flex gap-2">{r.photos.map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <a key={p} href={p} target="_blank" rel="noreferrer"><img src={p} alt="Review photo" className="size-20 rounded-lg object-cover" /></a>
              ))}</div>}
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {r.status !== "approved" && <button onClick={() => set(r._id, "approved")} className="btn-primary !py-2">Approve</button>}
                {r.status !== "rejected" && <button onClick={() => set(r._id, "rejected")} className="btn-ghost !py-2">Reject</button>}
                <a href={`/admin/orders/${r.order}`} className="btn-ghost !py-2">See order</a>
                <button aria-label="Delete review" onClick={async () => { if (!confirm("Delete this review for good?")) return; try { await api(`/api/admin/r/reviews/${r._id}`, "DELETE"); toast("Deleted"); load(); } catch (e) { toast((e as Error).message, "error"); } }} className="btn ml-auto !px-3 !py-2 text-red-700 hover:bg-red-50"><Trash2 size={15} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
