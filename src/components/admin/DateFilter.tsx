"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export function DateFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(sp.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    router.push(`${pathname}?${p}`);
  };
  return (
    <div className="flex items-center gap-2 text-sm">
      <input type="date" className="field !w-auto !py-2" value={sp.get("from") ?? ""} onChange={(e) => set("from", e.target.value)} aria-label="From date" />
      <span>–</span>
      <input type="date" className="field !w-auto !py-2" value={sp.get("to") ?? ""} onChange={(e) => set("to", e.target.value)} aria-label="To date" />
    </div>
  );
}
