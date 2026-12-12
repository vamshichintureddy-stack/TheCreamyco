import { HttpError } from "./http";

// Simple fixed-window limiter. On Vercel this is per-instance; for strict global limits
// swap the Map for Upstash Redis (same interface).
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  b.count++;
  if (b.count > limit) throw new HttpError(429, "Too many attempts. Please wait a moment and try again.");
}
