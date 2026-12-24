"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X, ArrowRight } from "lucide-react";
import clsx from "clsx";
import { Logo } from "./Logo";
import { HeaderSearch } from "./HeaderSearch";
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
  const icon = "relative grid size-11 place-items-center rounded-lg text-ink transition-colors hover:bg-ink/10";

  return (
    <>
      <header className={clsx("fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300", scrolled || search ? "bg-butter/90 shadow-[0_1px_0_rgba(247,243,236,0.1)] backdrop-blur-xl" : "bg-gradient-to-b from-black/35 to-transparent")}>
        <div className={clsx("mx-auto flex w-full max-w-[1640px] items-center justify-between gap-4 px-5 transition-[padding] duration-300 sm:px-8 lg:px-[clamp(32px,3.6vw,56px)]", scrolled ? "py-2" : "py-4")}>
          <div className={clsx("shrink-0", search && "hidden md:block")}>
            <Logo />
          </div>

          {search ? (
            <HeaderSearch onClose={closeSearch} />
          ) : (
          <nav className="hidden items-center gap-[clamp(14px,1.7vw,30px)] xl:flex" aria-label="Main">
            {NAV.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={clsx("whitespace-nowrap bg-[linear-gradient(currentColor,currentColor)] bg-[0_calc(100%-7px)] bg-no-repeat py-2.5 text-[15px] font-medium transition-[background-size] duration-300 hover:bg-[length:100%_1px]", active ? "bg-[length:100%_1px]" : "bg-[length:0_1px]")}>
                  {n.label}
                </Link>
              );
            })}
          </nav>
          )}

          <div className="flex items-center gap-0.5">
            {!search && (
              <button className={icon} aria-label="Search products" onClick={() => setSearch(true)}>
                <Search size={19} strokeWidth={1.6} />
              </button>
            )}
            <Link href="/account" className={clsx(icon, "hidden sm:grid")} aria-label="My account">
              <User size={19} strokeWidth={1.6} />
            </Link>
            <Link href="/wishlist" className={clsx(icon, "hidden sm:grid")} aria-label="Wishlist">
              <Heart size={19} strokeWidth={1.6} />
              {mounted && wish > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-berry" />}
            </Link>
            <button id="cart-button" className={icon} aria-label={`Cart, ${count} items`} onClick={() => setOpen(true)}>
              <motion.span key={bump} initial={{ scale: 1 }} animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 0.45 }}>
                <ShoppingBag size={19} strokeWidth={1.6} />
              </motion.span>
              {mounted && count > 0 && (
                <span className="absolute right-0 top-0 grid min-w-[18px] place-items-center rounded-full bg-cta px-1 text-[11px] font-bold leading-[18px] text-oncta">
                  {count}
                </span>
              )}
            </button>
            <button className={clsx(icon, "xl:hidden")} aria-label="Open menu" onClick={() => setDrawer(true)}>
              <Menu size={21} strokeWidth={1.6} />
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
              className="absolute inset-y-0 right-0 flex w-[min(420px,92vw)] flex-col overflow-hidden bg-paper-deep text-ink shadow-2xl"
              variants={{ open: { x: 0 }, closed: { x: "100%" } }}
              transition={{ type: "spring", damping: 32, stiffness: 300 }}
            >
              <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
                <Logo />
                <button onClick={() => setDrawer(false)} className="grid size-10 place-items-center rounded-full hover:bg-ink/10" aria-label="Close menu">
                  <X size={22} />
                </button>
              </div>
              <motion.nav
                className="flex-1 overflow-y-auto px-6 py-4"
                variants={{ open: { transition: { staggerChildren: 0.045, delayChildren: 0.12 } }, closed: {} }}
              >
                {NAV.map((n) => (
                  <motion.div key={n.href} variants={{ open: { opacity: 1, x: 0 }, closed: { opacity: 0, x: 30 } }}>
                    <Link href={n.href} className="group flex items-center justify-between border-b border-ink/10 py-3.5 creamy text-2xl sm:text-3xl">
                      <span className="transition group-hover:text-gold-light">{n.label}</span>
                      <ArrowRight size={18} className="text-gold-light transition-transform group-hover:translate-x-1" />
                    </Link>
                  </motion.div>
                ))}
                <motion.div variants={{ open: { opacity: 1 }, closed: { opacity: 0 } }} className="mt-6 grid grid-cols-2 gap-3 text-sm">
                  <Link href="/account" className="btn-ghost-light !py-2.5">Account</Link>
                  <Link href="/wishlist" className="btn-ghost-light !py-2.5">Wishlist</Link>
                  <Link href="/trade" className="btn-gold col-span-2 !py-3">Retailer login</Link>
                  <Link href="/contact?type=quote#enquiry" className="btn-ghost-light col-span-2 !py-3">Get a Quote</Link>
                </motion.div>
              </motion.nav>
              <div className="border-t border-ink/10 px-6 py-4 text-xs text-ink/60">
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
