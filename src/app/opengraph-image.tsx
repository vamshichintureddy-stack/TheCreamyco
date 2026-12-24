import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "THE CREAMY CO — Crafted for Moments Worth Savouring.";

export default async function OG() {
  const logo = await readFile(path.join(process.cwd(), "public/brand/logo-full.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 60, padding: "0 80px", background: "#000", color: "#f3ecff" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={logoSrc} width={440} height={440} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 66, lineHeight: 1.08, maxWidth: 560 }}>Crafted for Moments Worth Savouring.</div>
          <div style={{ fontSize: 26, marginTop: 30, color: "#ffb938" }}>Premium ice cream · Hyderabad, Telangana</div>
        </div>
      </div>
    ),
    size
  );
}
