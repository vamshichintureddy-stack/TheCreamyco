import { Types } from "mongoose";
import { Product, Review } from "@/lib/models";
import { handle, ok, clientIp, HttpError } from "@/lib/http";
import { loadOrderFor } from "@/lib/order-access";
import { getSessionUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { saveMedia } from "@/lib/media";
import { escHtml, notifyAdminText } from "@/lib/notify";
import { SITE } from "@/lib/site";
import { z } from "zod";

const input = z.object({
  order: z.string().length(24),
  k: z.string().max(64).optional(),
  product: z.string().length(24),
  rating: z.coerce.number().int().min(1, "Choose a star rating").max(5),
  text: z.string().trim().min(10, "Please write a little more, at least 10 letters").max(1000),
  name: z.string().trim().min(2, "Enter your name").max(60),
});

/** Only the person who placed the order (their login, or the private link in their confirmation) can review it. */
async function ownOrder(id: string, k?: string) {
  const r = await loadOrderFor(id, k);
  if (!r || (!r.owner && !k)) throw new HttpError(404, "Order not found.");
  return r.order;
}

export const GET = handle(async (req: Request) => {
  const u = new URL(req.url).searchParams;
  const o = await ownOrder(u.get("order") ?? "", u.get("k") ?? undefined);
  const list = await Review.find({ order: o._id }).select("product status").lean();
  return ok({ reviewed: list.map((r) => ({ product: String(r.product), status: r.status })) });
});

export const POST = handle(async (req: Request) => {
  rateLimit(`review:${clientIp(req)}`, 12, 60 * 60_000);
  const fd = await req.formData().catch(() => { throw new HttpError(413, "Those photos are too large. Please send fewer or smaller ones."); });
  const d = input.parse({ ...Object.fromEntries([...fd].filter(([, v]) => typeof v === "string")) });
  const order = await ownOrder(d.order, d.k || undefined);
  if (order.status !== "Delivered") throw new HttpError(409, "You can review an order once it has been delivered.");
  const item = (order.items as unknown as { product: string; name: string }[]).find((i) => String(i.product) === d.product);
  if (!item || !Types.ObjectId.isValid(d.product)) throw new HttpError(400, "That ice cream isn't part of this order.");
  if (await Review.exists({ order: order._id, product: d.product })) throw new HttpError(409, "You've already reviewed this one. Thank you!");
  const photos: string[] = [];
  for (const f of fd.getAll("photos").slice(0, 3)) if (f instanceof File && f.size) photos.push(await saveMedia(f, { folder: "reviews" }));
  const user = await getSessionUser();
  const product = await Product.findById(d.product).select("name").lean();
  try {
    await Review.create({ product: d.product, productName: product?.name ?? item.name, order: order._id, user: user?.id, name: d.name, rating: d.rating, text: d.text, photos });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) throw new HttpError(409, "You've already reviewed this one. Thank you!");
    throw e;
  }
  await notifyAdminText(`New ${d.rating}-star review to check`, `<p><b>${escHtml(d.name)}</b> on ${escHtml(item.name)}, ${d.rating} of 5:</p><p>${escHtml(d.text)}</p><p><a href="${SITE.url}/admin/reviews">Approve or reject it</a></p>`);
  return ok({ ok: true }, 201);
});
