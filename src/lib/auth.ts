import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectDB } from "./db";
import { User, type Role } from "./models";

export const SESSION_COOKIE = "tcc_session";
const MAX_AGE = 60 * 60 * 24 * 14; // 14 days

function secret() {
  const s = process.env.NEXTAUTH_SECRET;
  if (!s || s.length < 32) throw new Error("NEXTAUTH_SECRET must be set (32+ chars)");
  return new TextEncoder().encode(s);
}

export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const checkPassword = (p: string, h: string) => bcrypt.compare(p, h);
export const randomToken = () => crypto.randomBytes(32).toString("hex");
export const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export async function createSession(user: { _id: unknown; role: string; tokenVersion?: number | null }) {
  const token = await new SignJWT({ role: user.role, v: user.tokenVersion ?? 0 })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user._id))
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: Role;
  emailVerified: boolean;
  mobileVerified: boolean;
};

/** Reads the session cookie and loads the user. Returns null when signed out or revoked. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    await connectDB();
    const u = await User.findById(payload.sub).lean();
    if (!u || !u.active || (u.tokenVersion ?? 0) !== payload.v) return null;
    return {
      id: String(u._id),
      name: u.name,
      email: u.email,
      mobile: u.mobile,
      role: u.role as Role,
      emailVerified: !!u.emailVerified,
      mobileVerified: !!u.mobileVerified,
    };
  } catch {
    return null;
  }
}

export const TRADE_ROLES: Role[] = ["retailer", "distributor"];
export const ADMIN_ROLES: Role[] = ["super_admin", "admin", "order_manager", "content_manager"];

/** Which admin roles may use each admin module. */
export const PERMISSIONS: Record<string, Role[]> = {
  dashboard: ["super_admin", "admin", "order_manager", "content_manager"],
  orders: ["super_admin", "admin", "order_manager"],
  refunds: ["super_admin", "admin"],
  products: ["super_admin", "admin", "content_manager"],
  inventory: ["super_admin", "admin", "order_manager"],
  content: ["super_admin", "admin", "content_manager"],
  enquiries: ["super_admin", "admin", "order_manager", "content_manager"],
  delivery: ["super_admin", "admin"],
  coupons: ["super_admin", "admin"],
  settings: ["super_admin"],
  customers: ["super_admin", "admin", "order_manager"],
  notifications: ["super_admin", "admin"],
  trade: ["super_admin", "admin"],
  payments: ["super_admin", "admin"],
  reviews: ["super_admin", "admin", "content_manager"],
  audit: ["super_admin"],
};

export function can(role: Role | undefined, module: keyof typeof PERMISSIONS | string) {
  return !!role && (PERMISSIONS[module] ?? []).includes(role);
}
