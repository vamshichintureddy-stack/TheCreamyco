import { checkDelivery } from "@/lib/delivery";
import { getRecentTelanganaPins } from "@/lib/telangana-pins";
import { handle, ok, body, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

export const GET = handle(async (req: Request) => {
  rateLimit(`pin-recent:${clientIp(req)}`, 60, 60_000);
  const recent = await getRecentTelanganaPins(12);
  return ok({
    originHub: "Bahadurpally, Hyderabad (500043)",
    tiers: [
      { range: "1 – 30 km", time: "30 mins" },
      { range: "30 – 80 km", time: "1 hour" },
      { range: "80 – 150 km", time: "1 hr 40 mins" },
      { range: "More than 150 km", time: "2:00 hours+" },
    ],
    recent,
  });
});

export const POST = handle(async (req: Request) => {
  rateLimit(`pin:${clientIp(req)}`, 40, 60_000);
  const { pincode, lat, lng } = await body(
    req,
    z.object({
      pincode: z.string().trim().max(10).optional().default(""),
      lat: z.number().min(-90).max(90).optional(),
      lng: z.number().min(-180).max(180).optional(),
    })
  );
  return ok(await checkDelivery(pincode, { lat, lng }));
});
