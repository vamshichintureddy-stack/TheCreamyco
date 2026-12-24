"use client";
import clsx from "clsx";

export async function api<T = any>(url: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
  return j as T;
}

const TONES: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Completed: "bg-emerald-100 text-emerald-800",
  approved: "bg-emerald-100 text-emerald-800",
  sent: "bg-sky-100 text-sky-800",
  delivered: "bg-emerald-100 text-emerald-800",
  read: "bg-emerald-100 text-emerald-800",
  info_requested: "bg-sky-100 text-sky-800",
  suspended: "bg-slate-200 text-slate-700",
  wholesale: "bg-indigo-100 text-indigo-800",
  pending: "bg-amber-100 text-amber-800",
  cod_pending: "bg-orange-100 text-orange-800",
  "Order Placed": "bg-sky-100 text-sky-800",
  "Payment Confirmed": "bg-sky-100 text-sky-800",
  "Order Accepted": "bg-indigo-100 text-indigo-800",
  Preparing: "bg-violet-100 text-violet-800",
  "Ready for Dispatch": "bg-violet-100 text-violet-800",
  "Out for Delivery": "bg-fuchsia-100 text-fuchsia-800",
  active: "bg-emerald-100 text-emerald-800",
  draft: "bg-slate-100 text-slate-600",
  archived: "bg-slate-100 text-slate-500",
  New: "bg-amber-100 text-amber-800",
  queued: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-700",
  "Payment Failed": "bg-red-100 text-red-700",
  Cancelled: "bg-red-100 text-red-700",
  Rejected: "bg-red-100 text-red-700",
  rejected: "bg-red-100 text-red-700",
  skipped: "bg-slate-100 text-slate-600",
  refund_initiated: "bg-violet-100 text-violet-800",
  refunded: "bg-violet-100 text-violet-800",
  "Refund Initiated": "bg-violet-100 text-violet-800",
  Refunded: "bg-violet-100 text-violet-800",
  restock: "bg-emerald-100 text-emerald-800",
  adjustment: "bg-slate-100 text-slate-700",
  order: "bg-sky-100 text-sky-800",
  cancellation: "bg-amber-100 text-amber-800",
  refund: "bg-violet-100 text-violet-800",
};
export function Pill({ v }: { v?: string | boolean | null }) {
  const s = typeof v === "boolean" ? (v ? "Yes" : "No") : v ?? "—";
  const label = s === "cod_pending" ? "COD · to collect" : String(s).replace(/_/g, " ");
  return <span className={clsx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap", TONES[String(s)] ?? (s === "Yes" ? "bg-emerald-100 text-emerald-800" : "bg-navy/5 text-navy/70"))}><span className="size-1.5 rounded-full bg-current opacity-70" />{label}</span>;
}

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="text-[26px] leading-tight md:text-[28px]">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-[13.5px] text-navy/55">{sub}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export const th = "px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-navy/50";
export const td = "px-4 py-3 align-top";

/** Small toast notifications for the admin. Call toast("Saved") from anywhere in the admin. */
export function toast(message: string, tone: "ok" | "error" = "ok") {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("admin-toast", { detail: { message, tone } }));
}
