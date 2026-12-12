"use client";
import { Download } from "lucide-react";
export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[14px] font-semibold text-butter transition hover:bg-black">
      <Download size={15} /> Download PDF
    </button>
  );
}
