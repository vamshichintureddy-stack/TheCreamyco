import { RESOURCES } from "@/lib/admin-resources";
import { ensureRanges } from "@/lib/ranges";
import { revalidateFor } from "@/lib/revalidate";
import { handle, ok, requireAdmin, HttpError, audit } from "@/lib/http";

type Ctx = { params: Promise<{ resource: string }> };
const get = async (ctx: Ctx) => {
  const r = RESOURCES[(await ctx.params).resource];
  if (!r) throw new HttpError(404, "Unknown resource");
  return r;
};

export const GET = handle(async (req: Request, ctx: Ctx) => {
  const { resource } = await ctx.params;
  const r = await get(ctx);
  await requireAdmin(r.module);
  if (resource === "categories") await ensureRanges();
  const u = new URL(req.url);
  const q = u.searchParams.get("q")?.trim();
  const filter: Record<string, unknown> = {};
  if (q && r.search) filter.$or = r.search.map((f) => ({ [f]: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }));
  const status = u.searchParams.get("status");
  if (status) filter.status = status;
  const type = u.searchParams.get("type");
  if (type) filter.type = type;
  const items = await r.model.find(filter).sort(r.sort ?? { createdAt: -1 }).limit(500).lean();
  return ok({ items });
});

export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { resource } = await ctx.params;
  const r = await get(ctx);
  if (resource === "reviews" || resource === "enquiries") throw new HttpError(405, "These come from customers and can't be added here.");
  const admin = await requireAdmin(r.module);
  const data = r.schema.parse(await req.json());
  try {
    const doc = await r.model.create(data);
    await audit(admin, "create", resource, String(doc._id), undefined, req);
    revalidateFor(resource);
    return ok({ item: doc }, 201);
  } catch (e) {
    if ((e as { code?: number }).code === 11000) throw new HttpError(409, "An item with this slug/code already exists.");
    throw e;
  }
});
