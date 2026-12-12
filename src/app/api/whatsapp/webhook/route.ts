import { connectDB } from "@/lib/db";
import { Notification } from "@/lib/models";
import crypto from "crypto";

export const dynamic = "force-dynamic";

// Meta webhook verification handshake
export async function GET(req: Request) {
  const u = new URL(req.url);
  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
  if (verifyToken && u.searchParams.get("hub.mode") === "subscribe" && u.searchParams.get("hub.verify_token") === verifyToken)
    return new Response(u.searchParams.get("hub.challenge") || "", { status: 200 });
  return new Response("forbidden", { status: 403 });
}

// Delivery receipts: only here do we record "delivered"/"read" — confirmed by the provider.
export async function POST(req: Request) {
  const raw = await req.text();
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) return new Response("forbidden", { status: 403 });
  const sig = req.headers.get("x-hub-signature-256") || "";
  const exp = "sha256=" + crypto.createHmac("sha256", appSecret).update(raw).digest("hex");
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return new Response("bad sig", { status: 401 });
  const body = JSON.parse(raw || "{}");
  await connectDB();
  for (const entry of body.entry ?? [])
    for (const ch of entry.changes ?? [])
      for (const st of ch.value?.statuses ?? []) {
        const map: Record<string, string> = { delivered: "delivered", read: "read", failed: "failed", sent: "sent" };
        if (map[st.status])
          await Notification.updateOne({ providerId: st.id }, { status: map[st.status], ...(st.errors?.[0] ? { error: st.errors[0].title } : {}) });
      }
  return Response.json({ ok: true });
}
