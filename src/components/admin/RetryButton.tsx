"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export function RetryButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button disabled={busy} onClick={async () => { setBusy(true); await fetch(`/api/admin/notifications/${id}`, { method: "POST" }); router.refresh(); setBusy(false); }} className="text-xs font-semibold underline">
      {busy ? "…" : "Retry"}
    </button>
  );
}
