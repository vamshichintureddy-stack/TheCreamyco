"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { api, PageTitle, Pill, th, td } from "./ui";
import { MediaField } from "./MediaField";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "select" | "checkbox" | "date" | "media" | "list" | "url";
  options?: string[];
  folder?: string;
  multiple?: boolean;
  accept?: string;
  full?: boolean;
  help?: string;
  required?: boolean;
};
export type Column = { key: string; label: string; render?: (row: any) => React.ReactNode };

export function AdminCrud({
  resource, title, sub, fields, columns, defaults, filters, canCreate = true, canDelete = true, createLabel = "Add new",
}: {
  resource: string; title: string; sub?: string; fields: Field[]; columns: Column[]; defaults: Record<string, unknown>;
  filters?: { key: string; options: string[] }; canCreate?: boolean; canDelete?: boolean; createLabel?: string;
}) {
  const [rows, setRows] = useState<any[] | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [edit, setEdit] = useState<Record<string, any> | null>(null);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (filter && filters) p.set(filters.key, filter);
    try {
      setRows((await api<{ items: any[] }>(`/api/admin/r/${resource}?${p}`)).items);
    } catch (e) {
      setErr((e as Error).message);
      setRows([]);
    }
  }, [resource, q, filter, filters]);
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      const body: Record<string, any> = {};
      for (const f of fields) body[f.name] = edit?.[f.name] ?? (f.type === "number" ? null : f.type === "media" && f.multiple !== false ? [] : "");
      for (const f of fields) if (f.type === "date" && body[f.name]) body[f.name] = String(body[f.name]).slice(0, 10);
      if (edit?._id) await api(`/api/admin/r/${resource}/${edit._id}`, "PUT", body);
      else await api(`/api/admin/r/${resource}`, "POST", body);
      setEdit(null);
      load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  }
  async function del(id: string) {
    if (!confirm("Delete this item? This can't be undone.")) return;
    await api(`/api/admin/r/${resource}/${id}`, "DELETE").catch((e) => setErr(e.message));
    load();
  }

  const input = (f: Field) => {
    const v = edit?.[f.name];
    const set = (val: unknown) => setEdit({ ...edit!, [f.name]: val });
    switch (f.type) {
      case "textarea": return <textarea className="field" rows={4} value={v ?? ""} onChange={(e) => set(e.target.value)} />;
      case "number": return <input type="number" className="field" value={v ?? ""} onChange={(e) => set(e.target.value === "" ? undefined : Number(e.target.value))} />;
      case "select": return <select className="field" value={v ?? ""} onChange={(e) => set(e.target.value)}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>;
      case "checkbox": return <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} className="size-4 accent-navy" /> {f.help ?? "Enabled"}</label>;
      case "date": return <input type="date" className="field" value={v ? String(v).slice(0, 10) : ""} onChange={(e) => set(e.target.value)} />;
      case "media": return <MediaField value={(f.multiple === false ? (v ? [v] : []) : v) ?? []} onChange={(arr) => set(f.multiple === false ? arr[0] ?? "" : arr)} folder={f.folder ?? "gallery"} multiple={f.multiple !== false} accept={f.accept} />;
      case "list": return <textarea className="field font-mono text-sm" rows={4} value={(v ?? []).join(", ")} onChange={(e) => set(e.target.value.split(/[\s,]+/).filter(Boolean))} />;
      default: return <input className="field" type={f.type === "url" ? "url" : "text"} value={v ?? ""} required={f.required} onChange={(e) => set(e.target.value)} />;
    }
  };

  return (
    <div>
      <PageTitle title={title} sub={sub}>
        {canCreate && <button onClick={() => setEdit({ ...defaults })} className="btn-primary !py-2.5"><Plus size={16} /> {createLabel}</button>}
      </PageTitle>
      <div className="mb-4 flex flex-wrap gap-2">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="field !w-64 !py-2 !pl-9" />
        </form>
        {filters && (
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="field !w-auto !py-2">
            <option value="">All</option>
            {filters.options.map((o) => <option key={o}>{o}</option>)}
          </select>
        )}
      </div>
      {err && !edit && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <div className="overflow-x-auto rounded-2xl border border-navy/10 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ivory/60"><tr>{columns.map((c) => <th key={c.key} className={th}>{c.label}</th>)}<th className={th} /></tr></thead>
          <tbody>
            {rows === null ? (
              <tr><td colSpan={columns.length + 1} className="p-10 text-center"><Loader2 className="mx-auto animate-spin text-navy/40" /></td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={columns.length + 1} className="p-10 text-center text-navy/50">Nothing here yet.</td></tr>
            ) : (
              rows.map((r) => (
                <tr key={r._id} className="border-t border-navy/5 hover:bg-ivory/40">
                  {columns.map((c) => <td key={c.key} className={td}>{c.render ? c.render(r) : typeof r[c.key] === "boolean" ? <Pill v={r[c.key]} /> : String(r[c.key] ?? "—")}</td>)}
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <button onClick={() => setEdit(r)} className="mr-2 inline-grid size-8 place-items-center rounded-full hover:bg-navy/5" aria-label="Edit"><Pencil size={15} /></button>
                    {canDelete && <button onClick={() => del(r._id)} className="inline-grid size-8 place-items-center rounded-full text-cocoa hover:bg-red-50" aria-label="Delete"><Trash2 size={15} /></button>}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {edit && (
          <motion.div className="fixed inset-0 z-[80] flex justify-end bg-deep/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.form onSubmit={save} initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className="flex h-full w-full max-w-2xl flex-col bg-cream">
              <div className="flex items-center justify-between border-b border-navy/10 px-6 py-4">
                <h2 className="font-serif text-2xl">{edit._id ? "Edit" : "New"} {title.replace(/s$/, "").toLowerCase()}</h2>
                <button type="button" onClick={() => setEdit(null)} className="grid size-9 place-items-center rounded-full hover:bg-navy/5" aria-label="Close"><X size={18} /></button>
              </div>
              <div className="grid flex-1 gap-4 overflow-y-auto p-6 sm:grid-cols-2">
                {fields.map((f) => (
                  <div key={f.name} className={f.full || ["textarea", "media", "list"].includes(f.type ?? "") ? "sm:col-span-2" : ""}>
                    <span className="label">{f.label}</span>
                    {input(f)}
                    {f.help && f.type !== "checkbox" && <p className="mt-1 text-xs text-navy/50">{f.help}</p>}
                  </div>
                ))}
              </div>
              <div className="border-t border-navy/10 px-6 py-4">
                {err && <p className="mb-3 text-sm text-red-600">{err}</p>}
                <button className="btn-primary" disabled={saving}>{saving && <Loader2 size={16} className="animate-spin" />} Save</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
