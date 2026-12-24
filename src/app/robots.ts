import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api", "/checkout", "/cart", "/orders", "/trade", "/application-status", "/wishlist", "/reset-password", "/verify-email"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
