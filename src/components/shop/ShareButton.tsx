"use client";
import { Share2 } from "lucide-react";
import { useToast } from "@/lib/store";

/** Opens the phone's share sheet; on desktop it copies the link instead. */
export function ShareButton({ name, className }: { name: string; className?: string }) {
  const toast = useToast((s) => s.push);
  async function share() {
    const url = window.location.href.split("#")[0];
    const text = `${name} ice cream from THE CREAMY CO`;
    try {
      if (navigator.share) return await navigator.share({ title: text, text, url });
      await navigator.clipboard.writeText(url);
      toast("Link copied");
    } catch {}
  }
  return (
    <button type="button" onClick={share} className={className}>
      <Share2 size={16} /> Share
    </button>
  );
}
