"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { KeyRound, Loader2 } from "lucide-react";
import { api, PageTitle, toast } from "@/components/admin/ui";

export default function Account() {
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (f.next !== f.confirm) return setErr("The new passwords don't match.");
    if (f.next.length < 12) return setErr("Use at least 12 characters.");
    setBusy(true);
    try {
      await api("/api/admin/password", "POST", { current: f.current, next: f.next });
      setF({ current: "", next: "", confirm: "" });
      toast("Password changed");
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <div>
      <PageTitle title="My account" sub="Change the password you use to sign in to the admin." />
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-md space-y-4 rounded-2xl bg-card p-6">
        <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-navy text-ivory"><KeyRound size={18} /></span><h2 className="font-serif text-2xl">Change password</h2></div>
        {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
        <div><label className="label">Current password</label><input type="password" autoComplete="current-password" className="field" required value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></div>
        <div><label className="label">New password</label><input type="password" autoComplete="new-password" className="field" required minLength={12} value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} /><p className="mt-1 text-xs text-navy/50">At least 12 characters. Other devices will be signed out.</p></div>
        <div><label className="label">Confirm new password</label><input type="password" autoComplete="new-password" className="field" required value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></div>
        <button className="btn-primary !py-2.5" disabled={busy}>{busy && <Loader2 size={15} className="animate-spin" />} Update password</button>
      </motion.form>
    </div>
  );
}
