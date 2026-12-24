import { connectDB } from "@/lib/db";
import { Media } from "@/lib/models";

/** Serves a photo or PDF uploaded in the admin (or with a review). Names are random and never reused, so it can be cached for good. */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^[a-f0-9]{32}\.(jpg|png|webp|pdf)$/.test(key)) return new Response("Not found", { status: 404 });
  await connectDB();
  const m = await Media.findOne({ key });
  if (!m) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(m.data), {
    headers: { "Content-Type": m.type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Content-Disposition": "inline" },
  });
}
