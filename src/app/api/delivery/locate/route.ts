import { checkDelivery } from "@/lib/delivery";
import { reverseGeocodeCoords } from "@/lib/telangana-pins";
import { handle, ok, body, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

export const POST = handle(async (req: Request) => {
  rateLimit(`locate:${clientIp(req)}`, 25, 60_000);
  const { lat, lng } = await body(
    req,
    z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
  );

  const geo = await reverseGeocodeCoords(lat, lng);
  const delivery = await checkDelivery(geo.pincode || "", { lat, lng, geo });

  return ok({
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
    pincode: geo.pincode || (delivery.serviceable ? delivery.location.pincode : "") || "",
    street: geo.street || "",
    area: geo.area || (delivery.serviceable ? delivery.location.area : "") || "",
    city: geo.city || "",
    district: geo.district || (delivery.serviceable ? delivery.location.district : "") || "",
    state: geo.state || (delivery.serviceable ? "Telangana" : "") || "",
    delivery,
  });
});
