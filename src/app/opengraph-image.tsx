import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "THE CREAMY CO — Crafted for Moments Worth Savouring.";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#17213D", color: "#F6F0E5" }}>
        <div style={{ fontSize: 22, letterSpacing: 10, color: "#C9B68D" }}>THE CREAMY CO</div>
        <div style={{ fontSize: 84, marginTop: 30, lineHeight: 1.05, maxWidth: 900 }}>Crafted for Moments Worth Savouring.</div>
        <div style={{ fontSize: 26, marginTop: 30, color: "rgba(246,240,229,0.7)" }}>Premium ice cream · Hyderabad, Telangana</div>
      </div>
    ),
    size
  );
}
