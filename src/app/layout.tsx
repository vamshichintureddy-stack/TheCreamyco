import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Providers } from "@/components/Providers";
import { HideOnAdmin } from "@/components/HideOnAdmin";
import { WhatsAppFab } from "@/components/WhatsApp";
import { Analytics } from "@/components/Analytics";
import { SITE } from "@/lib/site";
import { getSettings } from "@/lib/settings";

const base: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "THE CREAMY CO | Ice Cream Manufacturer in Hyderabad", template: "%s | THE CREAMY CO" },
  description: "THE CREAMY CO makes, supplies and delivers ice cream across Hyderabad and Telangana, for homes, celebrations, retailers and distributors.",
  openGraph: { type: "website", siteName: "THE CREAMY CO", locale: "en_IN"},
  twitter: { card: "summary_large_image" },
};

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSettings();
  return { ...base, ...(seo.searchConsole && { verification: { google: seo.searchConsole } }) };
}

export const viewport: Viewport = {
  themeColor: "#161417",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body>
        <Providers whatsapp={settings.company.whatsapp.replace(/\D/g, "")}>
          <Navbar />
          <main id="main">{children}</main>
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>
          <CartDrawer />
          <WhatsAppFab />
          <Analytics id={settings.seo.gaId} />
        </Providers>
      </body>
    </html>
  );
}
