"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const KEY = "tcc-theme";

/**
 * Runs in <head> before paint. Follows the system light/dark setting unless the visitor
 * picked one with the toggle, and keeps following the system when it changes.
 */
export const THEME_SCRIPT = `(function(){try{var k="${KEY}",m=window.matchMedia("(prefers-color-scheme: dark)");function a(){var t=localStorage.getItem(k);document.documentElement.classList.toggle("dark",t==="dark"||(t!=="light"&&m.matches))}a();m.addEventListener("change",a);window.addEventListener("storage",a)}catch(e){}})()`;

/** Sun / moon button. Choosing the same theme as the system clears the choice, so it goes back to automatic. */
export function ThemeToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    setDark(html.classList.contains("dark"));
    const obs = new MutationObserver(() => setDark(html.classList.contains("dark")));
    obs.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  function toggle() {
    const html = document.documentElement;
    const next = !html.classList.contains("dark");
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches;
    try {
      if (next === system) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next ? "dark" : "light");
    } catch {}
    html.classList.add("theme-anim");
    html.classList.toggle("dark", next);
    window.setTimeout(() => html.classList.remove("theme-anim"), 400);
  }

  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button type="button" onClick={toggle} className={className} aria-label={label} title={label}>
      {/* both icons render on the server; CSS shows the right one so nothing flickers */}
      <Sun size={19} strokeWidth={2} className="hidden [.dark_&]:block" />
      <Moon size={18} strokeWidth={2} className="[.dark_&]:hidden" />
      {withLabel && (
        <>
          <span className="hidden [.dark_&]:inline">Light mode</span>
          <span className="[.dark_&]:hidden">Dark mode</span>
        </>
      )}
    </button>
  );
}
