"use client";
import { createContext, useContext, useEffect } from "react";
import { usePathname } from "next/navigation";
import { create } from "zustand";
import clsx from "clsx";
import { waForPath } from "@/lib/wa";

const Num = createContext("");
export const WaProvider = Num.Provider;

/** The page can set a more exact message (such as the pack being viewed) for the floating button. */
const usePageText = create<{ text: string; set: (t: string) => void }>()((set) => ({ text: "", set: (text) => set({ text }) }));
export function WaPageText({ text }: { text: string }) {
  const set = usePageText((s) => s.set);
  useEffect(() => {
    set(text);
    return () => set("");
  }, [text, set]);
  return null;
}

const href = (num: string, text: string) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;

export function WaIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.43 9.43 0 0 1-4.8-1.31l-.35-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.46-9.44a9.4 9.4 0 0 1 6.68 2.77 9.38 9.38 0 0 1 2.77 6.68c0 5.21-4.24 9.44-9.46 9.44zm8.05-17.5A11.3 11.3 0 0 0 12.04.67C5.77.67.67 5.77.67 12.04c0 2 .52 3.96 1.52 5.68L.57 23.5l5.92-1.55a11.35 11.35 0 0 0 5.55 1.41h.01c6.27 0 11.37-5.1 11.37-11.37 0-3.04-1.18-5.9-3.33-8.04z" />
    </svg>
  );
}

export function WaButton({ text, children, className, compact }: { text: string; children: React.ReactNode; className?: string; compact?: boolean }) {
  const num = useContext(Num);
  if (!num) return null;
  return (
    <a href={href(num, text)} target="_blank" rel="noopener noreferrer" className={className ?? clsx("btn-ghost", compact && "!px-4 !py-2.5 !text-[13px]")}>
      <WaIcon className="size-[18px] shrink-0 text-[#1fa855]" /> {children}
    </a>
  );
}

/** Floating WhatsApp button on every page of the website (the admin panel is staff only). */
export function WhatsAppFab() {
  const path = usePathname();
  const num = useContext(Num);
  const pageText = usePageText((s) => s.text);
  if (!num || path.startsWith("/admin")) return null;
  return (
    <a
      href={href(num, pageText || waForPath(path))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-[calc(1.25rem+var(--fab-lift,0px)+env(safe-area-inset-bottom))] right-5 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_14px_30px_-10px_rgba(0,0,0,0.45)] transition hover:-translate-y-0.5 sm:right-6 print:hidden"
    >
      <WaIcon className="size-7" />
    </a>
  );
}
