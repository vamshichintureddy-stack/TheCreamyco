import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Providers } from "@/components/Providers";
import { HideOnAdmin } from "@/components/HideOnAdmin";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { SITE } from "@/lib/site";
import { THEME_SCRIPT } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "THE CREAMY CO — Premium Ice Cream, Hyderabad", template: "%s · THE CREAMY CO" },
  description: "THE CREAMY CO makes, supplies and delivers ice cream across Hyderabad and Telangana — for homes, celebrations, retailers and distributors.",
  openGraph: { type: "website", siteName: "THE CREAMY CO", locale: "en_IN"},
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4ecdd" },
    { media: "(prefers-color-scheme: dark)", color: "#130a21" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* sets light or dark before the first paint, so there is no flash */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Providers>
          <Navbar />
          <main id="main">{children}</main>
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>
          <CartDrawer />
          <WhatsAppFab />
        </Providers>
      </body>
    </html>
  );
}
