// Admin dates are picked in Indian time, wherever the server runs.
const day = /^\d{4}-\d{2}-\d{2}$/;
/** A MongoDB date filter for whole days in India, or undefined when no valid date is given. */
export function istRange(from?: string | null, to?: string | null) {
  const r: { $gte?: Date; $lte?: Date } = {};
  if (from && day.test(from)) r.$gte = new Date(`${from}T00:00:00+05:30`);
  if (to && day.test(to)) r.$lte = new Date(`${to}T23:59:59.999+05:30`);
  return r.$gte || r.$lte ? r : undefined;
}
/** Midnight in India today, or on the first day of this month. */
export function istStart(of: "day" | "month" = "day") {
  const d = new Date(Date.now() + 5.5 * 3600_000);
  d.setUTCHours(0, 0, 0, 0);
  if (of === "month") d.setUTCDate(1);
  return new Date(d.getTime() - 5.5 * 3600_000);
}
export const istText = (d: unknown) => (d ? new Date(d as string).toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }).slice(0, 16) : "");
