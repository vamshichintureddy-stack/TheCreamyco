import { useId } from "react";
import clsx from "clsx";
import type { FlavourTheme } from "@/lib/flavour-theme";

/** Seeded pseudo-random so every flavour gets the same garnish on server and client. */
function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Mix a hex colour toward black (amt < 0) or white (amt > 0). */
function shade(hex: string, amt: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)
  );
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/*
 * Geometry (viewBox 400 x 460)
 * Tub: tapered paper cylinder. Top opening ellipse centre (200,230) rx 150 ry 30.
 * Base ellipse centre (200,420) rx 122 ry 22.
 * Cream: three soft piped tiers heaped above the rim, plus one drip over the lip.
 */
const RIM_Y = 230;
const BODY =
  "M50 230 L78 420 A122 22 0 0 0 322 420 L350 230 A150 30 0 0 1 50 230 Z";
// The three cream tiers, each a fat rounded rope seen from the side.
const TIER1 =
  "M44 224 C40 196 66 176 104 172 C128 158 166 156 200 160 C236 156 274 160 298 172 C336 176 362 198 356 224 C354 246 322 258 286 254 C258 262 226 264 200 262 C170 264 138 262 112 254 C76 258 46 246 44 224 Z";
const TIER2 =
  "M80 170 C76 142 104 122 140 120 C160 108 186 104 206 106 C234 104 262 112 278 124 C310 128 330 148 322 172 C318 192 292 200 262 196 C242 204 220 206 200 204 C178 206 156 204 136 198 C106 202 82 192 80 170 Z";
const TIER3 =
  "M120 118 C116 92 138 74 168 70 C182 56 198 48 214 50 C238 50 260 64 266 82 C288 92 294 112 282 128 C272 144 246 148 224 144 C206 150 182 150 164 146 C140 148 122 138 120 118 Z";
const PEAK = "M176 72 C180 50 196 34 214 30 C224 28 230 34 226 42 C220 52 212 56 214 66 C200 72 186 76 176 72 Z";

export function TubArt({
  theme,
  name,
  size = "100 ml",
  className,
  shadow = true,
  spoon = false,
}: {
  theme: FlavourTheme;
  name: string;
  size?: string;
  className?: string;
  shadow?: boolean;
  spoon?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const u = (k: string) => `${k}${id}`;
  const url = (k: string) => `url(#${u(k)})`;
  const r = rng(name);

  const cream = theme.scoop;
  const creamLo = shade(cream, -0.22);
  const creamDeep = shade(cream, -0.38);
  const creamHi = shade(cream, 0.55);
  const label = theme.cup;
  const labelLo = shade(label, -0.35);
  const ink = "#FBF5EA";

  // Garnish scattered over the upper tiers (nuts, chips, fruit pieces).
  const bits = theme.bits
    ? Array.from({ length: 22 }, () => {
        const tier = r();
        const cx = 200 + (r() - 0.5) * (tier < 0.4 ? 150 : tier < 0.75 ? 220 : 280);
        const cy = tier < 0.4 ? 84 + r() * 46 : tier < 0.75 ? 128 + r() * 50 : 180 + r() * 54;
        return { cx, cy, w: 1.4 + r() * 3, h: 1 + r() * 1.8, rot: r() * 180, o: 0.55 + r() * 0.4 };
      })
    : [];

  const nameSize = name.length > 16 ? 19 : name.length > 11 ? 23 : 28;

  return (
    <svg viewBox="0 0 400 460" className={clsx("overflow-visible", className)} role="img" aria-label={`${name}, a THE CREAMY CO tub heaped with ice cream`}>
      <defs>
        {/* paper grain */}
        <filter id={u("paper")} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" result="g" />
          <feComponentTransfer in="g" result="g2">
            <feFuncA type="linear" slope="0.16" />
          </feComponentTransfer>
          <feComposite in="g2" in2="SourceGraphic" operator="in" result="grain" />
          <feBlend in="SourceGraphic" in2="grain" mode="multiply" />
        </filter>
        {/* creamy surface: soft bump map lit from upper left */}
        <filter id={u("cream")} x="-10%" y="-10%" width="120%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.018 0.032" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G" result="wobbly" />
          <feGaussianBlur in="noise" stdDeviation="2.6" result="bump" />
          <feDiffuseLighting in="bump" surfaceScale="1.3" diffuseConstant="1.08" lightingColor="#ffffff" result="light">
            <feDistantLight azimuth="235" elevation="58" />
          </feDiffuseLighting>
          <feComposite in="light" in2="wobbly" operator="in" result="lightIn" />
          <feBlend in="wobbly" in2="lightIn" mode="multiply" result="lit" />
          <feSpecularLighting in="bump" surfaceScale="1.5" specularConstant="0.6" specularExponent="18" lightingColor="#ffffff" result="spec">
            <feDistantLight azimuth="235" elevation="50" />
          </feSpecularLighting>
          <feComposite in="spec" in2="wobbly" operator="in" result="specIn" />
          <feComposite in="lit" in2="specIn" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0" />
        </filter>
        <filter id={u("soft")} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={u("soft2")} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>

        {/* cylinder light: dark edges, window light at 30% */}
        <linearGradient id={u("cyl")} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.42" />
          <stop offset="0.14" stopColor="#000" stopOpacity="0.1" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="0.72" stopColor="#000" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000" stopOpacity="0.48" />
        </linearGradient>
        <linearGradient id={u("tierShade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={creamHi} />
          <stop offset="0.38" stopColor={cream} />
          <stop offset="0.82" stopColor={creamLo} />
          <stop offset="1" stopColor={creamDeep} />
        </linearGradient>
        <radialGradient id={u("tierSide")} cx="0.32" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#3b220f" stopOpacity="0.28" />
        </radialGradient>
        <linearGradient id={u("rim")} x1="0" x2="1">
          <stop offset="0" stopColor="#d9ccb5" />
          <stop offset="0.3" stopColor="#fffaf0" />
          <stop offset="0.75" stopColor="#efe4cf" />
          <stop offset="1" stopColor="#b9aa90" />
        </linearGradient>
        <linearGradient id={u("wood")} x1="0" x2="1">
          <stop offset="0" stopColor="#c99b67" />
          <stop offset="0.45" stopColor="#e9c99b" />
          <stop offset="1" stopColor="#b5834f" />
        </linearGradient>
        <clipPath id={u("body")}>
          <path d={BODY} />
        </clipPath>
        {/* curved label text follows the cylinder */}
        <path id={u("arcName")} d="M92 318 Q200 352 308 318" fill="none" />
        <path id={u("arcBrand")} d="M70 262 Q200 296 330 262" fill="none" />
        <path id={u("arcSize")} d="M110 364 Q200 392 290 364" fill="none" />
      </defs>

      {/* ground shadow */}
      {shadow && (
        <>
          <ellipse cx="206" cy="430" rx="150" ry="20" fill="#3a2414" opacity="0.28" filter={url("soft")} />
          <ellipse cx="200" cy="424" rx="118" ry="9" fill="#2a180c" opacity="0.35" filter={url("soft2")} />
        </>
      )}

      {/* ---- tub body ---- */}
      <g clipPath={url("body")}>
        <g filter={url("paper")}>
          <rect x="40" y="200" width="320" height="260" fill="#F6EEDF" />
          {/* coloured label band */}
          <path d="M40 286 Q200 330 360 286 V460 H40 Z" fill={label} />
          {/* fine rule above the band */}
          <path d="M40 279 Q200 323 360 279" stroke="#B8954E" strokeWidth="1.4" fill="none" opacity="0.9" />
          {/* pressed paper seam */}
          <path d="M262 230 L248 440" stroke="#000" strokeOpacity="0.07" strokeWidth="2" />
          {/* lower rule */}
          <path d="M60 392 Q200 424 340 392" stroke={ink} strokeOpacity="0.55" strokeWidth="1.2" fill="none" />
        </g>
        <path d={BODY} fill={url("cyl")} />
      </g>

      {/* label lettering */}
      <text style={{ fontFamily: "var(--font-sans)", fontSize: 10.5, fontWeight: 700, letterSpacing: 4.2 }} fill={labelLo} opacity="0.85">
        <textPath href={`#${u("arcBrand")}`} startOffset="50%" textAnchor="middle">
          THE CREAMY CO
        </textPath>
      </text>
      <text style={{ fontFamily: "var(--font-serif)", fontSize: nameSize, fontStyle: "italic", fontWeight: 500 }} fill={ink}>
        <textPath href={`#${u("arcName")}`} startOffset="50%" textAnchor="middle">
          {name}
        </textPath>
      </text>
      <text style={{ fontFamily: "var(--font-sans)", fontSize: 9.5, fontWeight: 700, letterSpacing: 3 }} fill={ink} opacity="0.8">
        <textPath href={`#${u("arcSize")}`} startOffset="50%" textAnchor="middle">
          {`${size.toUpperCase()} · SMALL BATCH`}
        </textPath>
      </text>

      {/* ---- rolled rim ---- */}
      <ellipse cx="200" cy={RIM_Y + 3} rx="153" ry="32" fill="#8d7c62" opacity="0.35" />
      <ellipse cx="200" cy={RIM_Y} rx="152" ry="31" fill={url("rim")} />
      <ellipse cx="200" cy={RIM_Y - 1} rx="143" ry="26" fill="#e6d9c2" />

      {/* ---- cream ---- */}
      {/* shadow the cream casts into the tub mouth */}
      <ellipse cx="204" cy={RIM_Y + 2} rx="140" ry="22" fill="#4a2c16" opacity="0.4" filter={url("soft2")} />

      <g filter={url("cream")}>
        {/* tier 1 + drip over the lip */}
        <path
          d="M300 236 C306 252 304 276 298 296 C295 308 286 310 283 298 C280 284 284 266 280 250 Z"
          fill={url("tierShade")}
        />
        <path d={TIER1} fill={url("tierShade")} />
        <path d={TIER1} fill={url("tierSide")} />
        {/* shadow under tier 2 */}
        <path d="M96 196 C150 214 250 214 314 192 C300 206 250 216 200 216 C150 216 112 208 96 196 Z" fill={creamDeep} opacity="0.55" />
        <path d={TIER2} fill={url("tierShade")} />
        <path d={TIER2} fill={url("tierSide")} />
        <path d="M134 146 C170 160 240 160 286 144 C276 156 240 160 206 160 C170 160 146 156 134 146 Z" fill={creamDeep} opacity="0.5" />
        <path d={TIER3} fill={url("tierShade")} />
        <path d={TIER3} fill={url("tierSide")} />
        <path d={PEAK} fill={url("tierShade")} />
      </g>

      {/* piping ridges: soft highlights and creases that sell the swirl */}
      <g fill="none" strokeLinecap="round">
        <path d="M70 206 C110 186 160 184 196 190" stroke="#fff" strokeOpacity="0.55" strokeWidth="5" filter={url("soft2")} />
        <path d="M112 152 C140 136 178 132 208 136" stroke="#fff" strokeOpacity="0.55" strokeWidth="4.5" filter={url("soft2")} />
        <path d="M146 100 C164 84 190 80 214 84" stroke="#fff" strokeOpacity="0.6" strokeWidth="4" filter={url("soft2")} />
        <path d="M188 58 C196 46 206 40 216 38" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" />
        <path d="M228 238 C262 236 300 230 330 214" stroke={creamDeep} strokeOpacity="0.45" strokeWidth="3" filter={url("soft2")} />
        <path d="M216 186 C244 186 272 180 296 166" stroke={creamDeep} strokeOpacity="0.4" strokeWidth="3" filter={url("soft2")} />
        <path d="M224 132 C244 132 262 124 274 112" stroke={creamDeep} strokeOpacity="0.4" strokeWidth="2.6" filter={url("soft2")} />
      </g>

      {/* garnish */}
      {bits.length > 0 && (
        <g>
          {bits.map((b, k) => (
            <g key={k} transform={`rotate(${b.rot.toFixed(1)} ${b.cx.toFixed(1)} ${b.cy.toFixed(1)})`} opacity={b.o.toFixed(2)}>
              <ellipse cx={b.cx.toFixed(1)} cy={b.cy.toFixed(1)} rx={b.w.toFixed(1)} ry={b.h.toFixed(1)} fill={theme.bits} />
              <ellipse cx={(b.cx - b.w * 0.3).toFixed(1)} cy={(b.cy - b.h * 0.35).toFixed(1)} rx={(b.w * 0.45).toFixed(1)} ry={(b.h * 0.35).toFixed(1)} fill="#fff" opacity="0.35" />
            </g>
          ))}
        </g>
      )}

      {/* wooden spoon tucked into the cream */}
      {spoon && (
        <g transform="rotate(24 300 120)">
          <rect x="290" y="34" width="19" height="140" rx="9.5" fill={url("wood")} />
          <path d="M296 44 V160" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
          <rect x="290" y="34" width="19" height="140" rx="9.5" fill="#000" opacity="0.06" filter={url("paper")} />
          <path d="M282 168 C296 178 312 176 320 166" stroke={creamDeep} strokeOpacity="0.4" strokeWidth="5" fill="none" filter={url("soft2")} />
        </g>
      )}
    </svg>
  );
}
