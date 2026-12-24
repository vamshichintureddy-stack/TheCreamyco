"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";

/** Google Analytics, only once an ID is saved in Admin > Settings. Never runs in the admin, or on pages that carry private links. */
export function Analytics({ id }: { id?: string }) {
  const path = usePathname();
  if (!id || /^\/(admin|orders|account|trade|reset-password|verify-email|application-status)/.test(path)) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}',{page_location:location.origin+location.pathname});`}</Script>
    </>
  );
}
