"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, ShoppingBag, IceCreamCone, Boxes, Truck, Tag, Inbox, Images, MapPinned, Quote, FileText, Users, Bell, Settings, Circle, CreditCard, Store, Layers, PanelTop, Star, BookOpen, History, Menu, KeyRound, ExternalLink, LogOut, ChevronDown, X } from "lucide-react";
import clsx from "clsx";
import { Toaster } from "./Toaster";

const ICONS: Record<string, typeof Circle> = { LayoutDashboard, ShoppingBag, IceCreamCone, Boxes, Truck, Tag, Inbox, Images, MapPinned, Quote, FileText, Users, Bell, Settings, KeyRound, CreditCard, Store, Layers, PanelTop, Star, BookOpen, History };
type NavItem = { href: string; label: string; icon: string; g?: string; badge?: number };
const GROUPS = ["Sales", "Catalogue", "Operations", "Content", "Account"];

const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "A";

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo.png" alt="" width={36} height={36} className="size-9 rounded-xl shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)]" />
      <span className="leading-tight">
        <span className="block text-[14px] font-extrabold tracking-tight text-ink">The Creamy Co</span>
        <span className="block text-[11px] font-medium text-ink/45">Admin</span>
      </span>
    </Link>
  );
}

export function AdminShell({ user, nav, children }: { user: { name: string; role: string }; nav: NavItem[]; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const current = nav.find((n) => isActive(n.href));

  useEffect(() => {
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const signOut = async () => { await fetch("/api/auth/logout", { method: "POST" }); router.push("/admin/login"); };

  const side = (layoutKey: string) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <Brand />
        {layoutKey === "mob" && <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-lg p-1.5 text-ink/50 hover:bg-ink/5"><X size={18} /></button>}
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {GROUPS.map((g) => {
          const items = nav.filter((n) => (n.g ?? "Account") === g);
          if (!items.length) return null;
          return (
            <div key={g} className="mt-4 first:mt-1">
              <p className="px-3 pb-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink/35">{g}</p>
              <div className="space-y-0.5">
                {items.map((n) => {
                  const I = ICONS[n.icon] ?? Circle;
                  const active = isActive(n.href);
                  return (
                    <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={clsx("group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors", active ? "text-[#3a1285]" : "text-ink/65 hover:text-ink")}>
                      {active && <motion.span layoutId={`nav-pill-${layoutKey}`} className="absolute inset-0 rounded-xl bg-[#f4eadb]" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                      {active && <motion.span layoutId={`nav-bar-${layoutKey}`} className="absolute -left-3 top-1.5 bottom-1.5 w-1 rounded-r-full bg-[#5a22b8]" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                      {!active && <span className="absolute inset-0 rounded-xl transition-colors group-hover:bg-ink/[0.04]" />}
                      <I size={17} strokeWidth={active ? 2.1 : 1.7} className="relative shrink-0" />
                      <span className="relative flex-1">{n.label}</span>
                      {!!n.badge && <span className="relative rounded-full bg-[#5a22b8] px-1.5 py-0.5 text-[10.5px] font-bold leading-none text-white">{n.badge}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
      <div className="m-3 rounded-2xl bg-[#faf6ef] p-3.5">
        <p className="text-[12px] font-semibold text-ink">Need the shop?</p>
        <Link href="/" target="_blank" className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-[#5a22b8] hover:underline">Open the website <ExternalLink size={12} /></Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-[#e8e0f6] bg-white lg:block">{side("desk")}</aside>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-[#14052f]/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside className="absolute inset-y-0 left-0 w-[260px] bg-white shadow-2xl" initial={{ x: -270 }} animate={{ x: 0 }} exit={{ x: -270 }} transition={{ type: "spring", stiffness: 380, damping: 36 }}>{side("mob")}</motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-[#e8e0f6] bg-white/85 px-4 backdrop-blur-md md:px-8">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-1.5 text-ink/70 hover:bg-ink/5 lg:hidden"><Menu size={20} /></button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-medium text-ink/45">{current?.g ?? "Admin"}</p>
            <p className="-mt-0.5 truncate text-[15px] font-bold text-ink">{current?.label ?? "Admin"}</p>
          </div>
          <Link href="/" target="_blank" className="hidden items-center gap-1.5 rounded-xl border border-[#ded3f0] px-3 py-2 text-[13px] font-semibold text-ink/75 transition hover:bg-[#faf6ef] sm:inline-flex">View site <ExternalLink size={13} /></Link>
          <div ref={menuRef} className="relative">
            <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition hover:bg-ink/[0.04]" aria-haspopup="menu" aria-expanded={menu}>
              <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-[#f3d9a4] to-[#ffb938] text-[13px] font-extrabold text-[#3b230a]">{initials(user.name)}</span>
              <span className="hidden text-left leading-tight md:block">
                <span className="block text-[13px] font-semibold capitalize text-ink">{user.name.toLowerCase()}</span>
                <span className="block text-[11px] capitalize text-ink/45">{user.role.replace("_", " ")}</span>
              </span>
              <ChevronDown size={15} className={clsx("text-ink/40 transition", menu && "rotate-180")} />
            </button>
            <AnimatePresence>
              {menu && (
                <motion.div role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.15 }} className="absolute right-0 mt-2 w-52 origin-top-right rounded-2xl border border-[#e8e0f6] bg-white p-1.5 shadow-[0_20px_40px_-16px_rgba(46,14,110,0.3)]">
                  <Link href="/admin/account" onClick={() => setMenu(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-ink/80 hover:bg-[#faf6ef]"><KeyRound size={15} /> Change password</Link>
                  <Link href="/" target="_blank" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-ink/80 hover:bg-[#faf6ef]"><ExternalLink size={15} /> View site</Link>
                  <button onClick={signOut} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-red-600 hover:bg-red-50"><LogOut size={15} /> Sign out</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] p-4 md:p-8">
          <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
            {children}
          </motion.div>
        </main>
      </div>
      <Toaster />
    </div>
  );
}
