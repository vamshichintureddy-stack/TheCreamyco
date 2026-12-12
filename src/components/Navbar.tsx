"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X, ArrowRight } from "lucide-react";
import clsx from "clsx";
import { Logo } from "./Logo";
import { HeaderSearch } from "./HeaderSearch";
import { ThemeToggle } from "./ThemeToggle";
import { NAV, SITE } from "@/lib/site";
import { useCart, useWishlist } from "@/lib/store";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const closeSearch = useCallback(() => setSearch(false), []);
  const [mounted, setMounted] = useState(false);
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const bump = useCart((s) => s.bump);
  const setOpen = useCart((s) => s.setOpen);
  const wish = useWishlist((s) => s.ids.length);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 28);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    setDrawer(false);
    setSearch(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);

  if (pathname.startsWith("/admin")) return null;
  const darkTop = /^\/(pricing|faq|policies)/.test(pathname);
  const overHero = darkTop && !scrolled;
  const light = overHero;

  const icon = clsx(
    "relative grid size-10 place-items-center rounded-full transition-all duration-300",
    light ? "text-white hover:bg-white/15" : "text-ink hover:bg-ink/6"
  );

  return (
    <>
      <header className={clsx("fixed inset-x-0 top-0 z-50 transition-all duration-500", overHero ? "pt-5" : "px-3 pt-3 sm:px-6")}>
        <div
          className={clsx(
            "mx-auto flex w-full max-w-[1340px] items-center justify-between gap-4 transition-all duration-500",
            overHero
              ? "px-5 sm:px-8 lg:px-12"
              : "rounded-full border border-ink/10 bg-butter/92 px-4 py-2 shadow-[0_8px_24px_-16px_rgba(42,30,23,0.4)] backdrop-blur-xl sm:px-6"
          )}
        >
          <div className={clsx("shrink-0", search && "hidden md:block")}>
            <Logo light={light} />
          </div>

          {search ? (
            <HeaderSearch onClose={closeSearch} light={light} />
          ) : (
          <nav
            className="hidden items-center gap-0.5 xl:flex"
            aria-label="Main"
          >
            {NAV.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={clsx(
                    "relative whitespace-nowrap px-3 py-2 text-[14px] font-medium transition-colors duration-300",
                    light ? (active ? "text-white" : "text-white/80 hover:text-white") : active ? "text-ink" : "text-ink/65 hover:text-ink"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className={clsx("absolute inset-x-3 -bottom-0.5 h-px", light ? "bg-white" : "bg-ink")}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{n.label}</span>
                </Link>
              );
            })}
          </nav>
          )}

          <div className="flex items-center gap-0.5">
            {!search && (
              <button className={icon} aria-label="Search products" onClick={() => setSearch(true)}>
                <Search size={19} strokeWidth={2} />
              </button>
            )}
            <ThemeToggle className={clsx(icon, "hidden sm:grid")} />
            <Link href="/account" className={clsx(icon, "hidden sm:grid")} aria-label="My account">
              <User size={19} strokeWidth={2} />
            </Link>
            <Link href="/wishlist" className={clsx(icon, "hidden sm:grid")} aria-label="Wishlist">
              <Heart size={19} strokeWidth={2} />
              {mounted && wish > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-berry" />}
            </Link>
            <button className={icon} aria-label={`Cart, ${count} items`} onClick={() => setOpen(true)}>
              <motion.span key={bump} initial={{ scale: 1 }} animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 0.45 }}>
                <ShoppingBag size={19} strokeWidth={2} />
              </motion.span>
              {mounted && count > 0 && (
                <span className="absolute right-0 top-0 grid min-w-[18px] place-items-center rounded-full bg-berry px-1 text-[10px] font-bold leading-[18px] text-white shadow-sm">
                  {count}
                </span>
              )}
            </button>
            <button className={clsx(icon, "xl:hidden")} aria-label="Open menu" onClick={() => setDrawer(true)}>
              <Menu size={21} strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[60] xl:hidden" initial="closed" animate="open" exit="closed">
            <motion.div
              className="absolute inset-0 bg-deep/65 backdrop-blur-md"
              variants={{ open: { opacity: 1 }, closed: { opacity: 0 } }}
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              className="tone-fixed absolute inset-y-0 right-0 flex w-[min(420px,92vw)] flex-col overflow-hidden bg-ink text-butter shadow-2xl"
              variants={{ open: { x: 0 }, closed: { x: "100%" } }}
              transition={{ type: "spring", damping: 32, stiffness: 300 }}
            >
              <div className="flex items-center justify-between border-b border-ivory/10 px-6 py-5">
                <Logo light />
                <button onClick={() => setDrawer(false)} className="grid size-10 place-items-center rounded-full hover:bg-ivory/10" aria-label="Close menu">
                  <X size={22} />
                </button>
              </div>
              <motion.nav
                className="flex-1 overflow-y-auto px-6 py-4"
                variants={{ open: { transition: { staggerChildren: 0.045, delayChildren: 0.12 } }, closed: {} }}
              >
                {NAV.map((n) => (
                  <motion.div key={n.href} variants={{ open: { opacity: 1, x: 0 }, closed: { opacity: 0, x: 30 } }}>
                    <Link href={n.href} className="group flex items-center justify-between border-b border-ivory/10 py-3.5 creamy text-2xl sm:text-3xl">
                      <span className="transition group-hover:text-gold-light">{n.label}</span>
                      <ArrowRight size={18} className="text-gold-light transition-transform group-hover:translate-x-1" />
                    </Link>
                  </motion.div>
                ))}
                <motion.div variants={{ open: { opacity: 1 }, closed: { opacity: 0 } }} className="mt-6 grid grid-cols-2 gap-3 text-sm">
                  <Link href="/account" className="btn-ghost-light !py-2.5">Account</Link>
                  <Link href="/wishlist" className="btn-ghost-light !py-2.5">Wishlist</Link>
                  <ThemeToggle withLabel className="btn-ghost-light col-span-2 !py-2.5" />
                  <Link href="/contact?type=quote#enquiry" className="btn col-span-2 bg-card !py-3 text-ink">Get a Quote</Link>
                </motion.div>
              </motion.nav>
              <div className="border-t border-ivory/10 px-6 py-4 text-xs text-ivory/60">
                <a href={`tel:+91${SITE.phone}`} className="hover:text-gold">+91 {SITE.phone}</a> ·{" "}
                <a href={`mailto:${SITE.email}`} className="hover:text-gold">{SITE.email}</a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
