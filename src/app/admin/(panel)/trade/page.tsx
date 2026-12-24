"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { api, PageTitle, Pill, th, td } from "@/components/admin/ui";

type T = { _id: string; applicationId: string; kind: string; status: string; businessName: string; fullName: string; mobile: string; area: string; city: string; expectedMonthly: string; createdAt: string; prices: number };
const STATUSES = [["", "All"], ["pending", "New"], ["info_requested", "Waiting for reply"], ["approved", "Approved"], ["suspended", "On hold"], ["rejected", "Rejected"]];

export default function Trade() {
  const [rows, setRows] = useState<T[] | null>(null);
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const load = useCallback(() => {
    setRows(null);
    api<{ items: T[] }>(`/api/admin/trade?${new URLSearchParams(Object.entries({ kind, status, q }).filter(([, v]) => v))}`).then((r) => setRows(r.items)).catch((e) => { setErr(e.message); setRows([]); });
  }, [kind, status, q]);
  useEffect(() => { load(); }, [kind, status]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <PageTitle title="Retailers & distributors" sub="Review applications, open logins and set each business's own wholesale prices." />
      <div className="mb-4 flex flex-wrap gap-2">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/40" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, mobile or ID" className="field !w-64 !py-2 !pl-9" /></form>
        <select className="field !w-auto !py-2" value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Type"><option value="">Retailers and distributors</option><option value="retailer">Retailers</option><option value="distributor">Distributors</option></select>
        <select className="field !w-auto !py-2" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </div>
      {err && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <div className="overflow-x-auto rounded-2xl bg-card">
        <table className="w-full min-w-[860px] text-sm">
          <thead><tr>{["Business", "Contact", "Area", "Expected monthly", "Status", "Prices set", "Applied"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {rows === null ? <tr><td colSpan={7} className="p-10 text-center"><Loader2 className="mx-auto animate-spin text-navy/40" /></td></tr> : !rows.length ? <tr><td colSpan={7} className="p-12 text-center text-navy/50">No applications here yet.</td></tr> : rows.map((t) => (
              <tr key={t._id} className="border-t border-[#f1eae0]">
                <td className={td}><Link href={`/admin/trade/${t._id}`} className="font-bold text-[#3a1285] hover:underline">{t.businessName}</Link><p className="text-xs capitalize text-navy/50">{t.kind}, {t.applicationId}</p></td>
                <td className={td}>{t.fullName}<br /><a href={`tel:+91${t.mobile}`} className="text-xs text-navy/55">{t.mobile}</a></td>
                <td className={td}>{t.area}, {t.city}</td>
                <td className={td}>{t.expectedMonthly}</td>
                <td className={td}><Pill v={t.status} /></td>
                <td className={td}>{t.status === "approved" && !t.prices ? <span className="font-semibold text-red-700">None yet</span> : t.prices}</td>
                <td className={`${td} whitespace-nowrap text-xs`}>{new Date(t.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
