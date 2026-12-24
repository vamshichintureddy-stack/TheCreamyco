"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { STATUS_LABEL } from "@/lib/trade-shared";
import { WaButton } from "../WhatsApp";
import { waDistributor } from "@/lib/wa";

type App = { applicationId: string; kind: string; businessName: string; status: string; infoRequest?: string; createdAt: string; replies: { text: string; at: string }[] };
const TEXT: Record<string, string> = {
  pending: "Our team is reading your application. We'll contact you on the mobile number and email you gave us.",
  info_requested: "Please answer below and we'll carry on with your application.",
  approved: "Your account is open. Sign in to see your prices and place orders.",
  rejected: "We can't take this forward right now. You're welcome to call us to talk about it.",
  suspended: "This account is on hold. Please call us.",
};

export function StatusCheck() {
  const sp = useSearchParams();
  const [key, setKey] = useState({ applicationId: sp.get("id") ?? "", mobile: "" });
  const [app, setApp] = useState<App | null>(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function send(method: "POST" | "PUT", extra = {}) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/trade/status", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...key, ...extra }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
      setApp(j.application);
      if (method === "PUT") { setReply(""); setMsg("Thank you. We have your reply."); }
    } catch (e) {
      setMsg((e as Error).message);
      if (method === "POST") setApp(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <form onSubmit={(e) => { e.preventDefault(); send("POST"); }} className="grid gap-5 rounded-xl border border-ink/10 bg-surface p-6 sm:grid-cols-2 sm:p-8">
        <div>
          <label className="label" htmlFor="st-id">Application ID</label>
          <input id="st-id" required className="field " placeholder="TCD-XXXXXXXX" value={key.applicationId} onChange={(e) => setKey({ ...key, applicationId: e.target.value })} maxLength={20} />
        </div>
        <div>
          <label className="label" htmlFor="st-mob">Mobile number</label>
          <input id="st-mob" required className="field" inputMode="numeric" pattern="[6-9][0-9]{9}" title="10-digit mobile number" maxLength={10} value={key.mobile} onChange={(e) => setKey({ ...key, mobile: e.target.value })} />
        </div>
        <button className="btn-primary sm:col-span-2" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />} Check status</button>
      </form>
      {msg && <p className="mt-4 rounded-xl border border-ink/10 bg-paper-deep px-4 py-3 text-[14px]" role="status">{msg}</p>}
      {app && (
        <div className="mt-6 rounded-xl border border-ink/10 bg-surface p-6 sm:p-8">
          <p className="text-[13px] font-semibold text-ink/55">{app.applicationId} · {app.businessName}</p>
          <h2 className="mt-2 text-[30px] font-medium leading-tight">{STATUS_LABEL[app.status] ?? app.status}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{TEXT[app.status]}</p>
          <p className="mt-2 text-[13px] text-ink/50">Applied on {new Date(app.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "long" })}</p>
          {app.status === "info_requested" && (
            <form onSubmit={(e) => { e.preventDefault(); send("PUT", { reply }); }} className="mt-5">
              <p className="whitespace-pre-line rounded-xl border border-gold bg-gold/15 p-4 text-[15px]">{app.infoRequest}</p>
              <label className="label mt-5" htmlFor="st-reply">Your reply</label>
              <textarea id="st-reply" required minLength={2} maxLength={2000} rows={4} className="field" value={reply} onChange={(e) => setReply(e.target.value)} />
              <button className="btn-primary mt-4" disabled={busy}>Send reply</button>
            </form>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {app.status === "approved" && <Link href="/trade/login" className="btn-primary">Sign in</Link>}
            <WaButton text={waDistributor(app.applicationId)}>Ask on WhatsApp</WaButton>
          </div>
        </div>
      )}
    </div>
  );
}
