import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getSessionUser, can, type SessionUser } from "./auth";
import { connectDB } from "./db";
import { AuditLog } from "./models";

export class HttpError extends Error {
  constructor(public status: number, message: string, public extra?: Record<string, unknown>) {
    super(message);
  }
}

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });

export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message, ...e.extra }, { status: e.status });
      if (e instanceof ZodError)
        return NextResponse.json({ error: e.issues[0]?.message || "Invalid input" }, { status: 400 });
      console.error("[api]", e);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const json = await req.json().catch(() => {
    throw new HttpError(400, "Invalid JSON body");
  });
  return schema.parse(json);
}

export async function requireUser(): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) throw new HttpError(401, "Please sign in to continue.");
  return u;
}

export async function requireAdmin(module: string): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) throw new HttpError(401, "Admin sign-in required.");
  if (!can(u.role, module)) throw new HttpError(403, "You do not have permission for this action.");
  await connectDB();
  return u;
}

export async function audit(actor: SessionUser, action: string, entity: string, entityId?: string, meta?: unknown, req?: Request) {
  try {
    await AuditLog.create({
      actor: actor.id,
      actorEmail: actor.email,
      action,
      entity,
      entityId,
      meta,
      ip: req ? clientIp(req) : undefined,
    });
  } catch (e) {
    console.error("[audit]", e);
  }
}

/** Client IP for rate limits and audit logs. Prefers headers the hosting platform sets itself. */
export function clientIp(req: Request) {
  const h = req.headers;
  const ip =
    h.get("x-vercel-forwarded-for")?.split(",")[0] ||
    h.get("x-real-ip") ||
    // Rightmost entry is the one added by the nearest proxy; the leftmost can be forged by the client.
    h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean).pop();
  return ip?.trim().slice(0, 64) || "local";
}
