"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function CancelOrder({ id, paid }: { id: string; paid: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go() {
    setBusy(true);
    const r = await fetch(`/api/orders/${id}/cancel`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason }) });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) return setErr(j.error);
    setOpen(false);
    router.refresh();
  }
  if (!open) return <button onClick={() => setOpen(true)} className="btn-ghost">Request cancellation</button>;
  return (
    <div className="w-full max-w-sm rounded-2xl border border-navy/10 bg-card p-4">
      <p className="text-sm">{paid ? "Your payment will be refunded to the original method." : "This order will be cancelled."}</p>
      <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" className="field mt-3" rows={2} />
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
      <div className="mt-3 flex gap-2">
        <button onClick={go} disabled={busy} className="btn-primary !py-2.5">{busy && <Loader2 size={14} className="animate-spin" />} Confirm</button>
        <button onClick={() => setOpen(false)} className="btn-ghost !py-2.5">Keep order</button>
      </div>
    </div>
  );
}
