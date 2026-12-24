import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const ADMIN_ROLES = ["super_admin", "admin", "order_manager", "content_manager"];
const WEBHOOKS = ["/api/payments/webhook", "/api/whatsapp/webhook", "/api/cron/"];
const AUTHED_API_PREFIXES = ["/api/orders", "/api/addresses", "/api/cart", "/api/wishlist", "/api/trade/quote", "/api/trade/orders", "/api/trade/details", "/api/trade/price-request"];
const BLOCKED_PROBE_RX = /(\/\.env|\/\.git|\/\.next\/server|\/scripts\/|\/package(-lock)?\.json|\/tsconfig\.json|\.map$)/i;

async function session(req: NextRequest) {
  const t = req.cookies.get("tcc_session")?.value;
  if (!t || !process.env.NEXTAUTH_SECRET) return null;
  try {
    const { payload } = await jwtVerify(t, new TextEncoder().encode(process.env.NEXTAUTH_SECRET));
    return payload as { sub: string; role: string };
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Defense-in-depth against middleware bypass headers and sensitive file probing.
  if (req.headers.has("x-middleware-subrequest")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (BLOCKED_PROBE_RX.test(pathname)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // CSRF & origin guard for all state-changing API routes (except signed webhooks).
  if (pathname.startsWith("/api/") && !["GET", "HEAD", "OPTIONS"].includes(req.method) && !WEBHOOKS.some((w) => pathname.startsWith(w))) {
    const host = req.headers.get("host");
    const origin = req.headers.get("origin");
    const referer = req.headers.get("referer");
    const secFetchSite = req.headers.get("sec-fetch-site");

    if (secFetchSite === "cross-site") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (origin) {
      try {
        if (new URL(origin).host !== host) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      } catch {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } else if (referer) {
      try {
        if (new URL(referer).host !== host) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      } catch {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } else if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  // Early auth gate for Admin API routes.
  if (pathname.startsWith("/api/admin")) {
    const s = await session(req);
    if (!s) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
    if (!ADMIN_ROLES.includes(s.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Early auth gate for Customer private API routes.
  if (AUTHED_API_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    const s = await session(req);
    if (!s) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  }

  // Admin & Account page protection.
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const s = await session(req);
    if (!s || !ADMIN_ROLES.includes(s.role)) return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  // The page itself checks that the signed-in account is an approved retailer or distributor.
  if (pathname === "/trade" || (pathname.startsWith("/trade/") && pathname !== "/trade/login")) {
    const s = await session(req);
    if (!s) return NextResponse.redirect(new URL(`/trade/login?next=${encodeURIComponent(pathname)}`, req.url));
  }
  if (pathname.startsWith("/account")) {
    const s = await session(req);
    if (!s) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(pathname)}`, req.url));
  }

  const res = NextResponse.next();
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/orders") ||
    pathname.startsWith("/trade") ||
    pathname.startsWith("/application-status") ||
    pathname.startsWith("/checkout")
  ) {
    res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.headers.set("Pragma", "no-cache");
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
