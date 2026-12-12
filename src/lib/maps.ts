// Client-safe Google Maps helpers for delivery addresses.
export type MapAddr = { house?: string; street?: string; area?: string; city?: string; district?: string; state?: string; pincode?: string; landmark?: string; lat?: number; lng?: number };

const hasPin = (a?: MapAddr) => !!a && typeof a.lat === "number" && typeof a.lng === "number";
const addrLine = (a: MapAddr) => [a.house, a.street, a.area, a.city, a.state, a.pincode].filter(Boolean).join(", ");

/** Opens the delivery spot in Google Maps: the exact pin if the customer shared it, otherwise the written address. */
export function mapsLink(a?: MapAddr) {
  if (!a) return "#";
  if (hasPin(a)) return `https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addrLine(a))}`;
}

/** Turn-by-turn directions to the delivery spot from wherever the rider is. */
export function directionsLink(a?: MapAddr) {
  if (!a) return "#";
  const dest = hasPin(a) ? `${a.lat},${a.lng}` : addrLine(a);
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}

/** Map preview that needs no API key. */
export function mapsEmbed(a?: MapAddr) {
  if (!a) return "";
  const q = hasPin(a) ? `${a.lat},${a.lng}` : addrLine(a);
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
}
