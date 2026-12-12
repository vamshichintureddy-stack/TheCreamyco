import { useId } from "react";
import clsx from "clsx";
import type { FlavourTheme } from "@/lib/flavour-theme";

/** Seeded pseudo-random so every flavour gets the same speckles on server and client. */
function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * THE CREAMY CO branded paper cup with a heaped scoop — the product "photo" used across the
 * home page whenever a flavour has no uploaded photography.
 */
export function CupArt({
  theme,
  name,
  size = "100 ml",
  className,
  shadow = true,
}: {
  theme: FlavourTheme;
  name: string;
  size?: string;
  className?: string;
  shadow?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const r = rng(name);
  const bits = Array.from({ length: 14 }, () => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    return { x: 120 + Math.cos(a) * d * 52, y: 80 + Math.sin(a) * d * 24, s: 0.9 + r() * 1.1, rot: r() * 180 };
  });
  const scoopPath =
    "M38 115 C38 72 68 38 120 38 C172 38 202 72 202 115 C195 121 180 121 170 117 C158 122 142 122 132 117 C124 122 116 122 108 117 C98 122 82 122 70 117 C60 121 45 121 38 115 Z";

  return (
    <svg
      viewBox="0 0 240 300"
      className={clsx(shadow && "drop-shadow-[0_28px_30px_rgba(0,0,0,0.28)]", className)}
      role="img"
      aria-label={`${name} — THE CREAMY CO ice cream cup`}
    >
      <defs>
        <radialGradient id={`sc${uid}`} cx="36%" cy="26%" r="76%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.3" stopColor={theme.scoop} />
          <stop offset="0.78" stopColor={theme.scoop} />
          <stop offset="1" stopColor="#4a2810" stopOpacity="0.22" />
        </radialGradient>
        <linearGradient id={`sb${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.58" stopColor="#4a2810" stopOpacity="0" />
          <stop offset="1" stopColor="#4a2810" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`cu${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="0.22" stopColor="#000" stopOpacity="0" />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </linearGradient>
        <clipPath id={`cl${uid}`}>
          <path d="M38 124h164l-20 158c-1 7-6 11-13 11H71c-7 0-12-4-13-11Z" />
        </clipPath>
        <clipPath id={`sp${uid}`}>
          <path d={scoopPath} />
        </clipPath>
        <clipPath id={`lg${uid}`}>
          <circle cx="120" cy="206" r="31" />
        </clipPath>
      </defs>

      {/* cup body */}
      <g clipPath={`url(#cl${uid})`}>
        <rect x="30" y="118" width="180" height="182" fill={theme.cup} />
        {/* creamy drip band */}
        <path
          d="M30 118h180v36c-10 6-18-6-28 2s-16 14-26 6-14-10-24-2-18 12-28 4-16-12-26-4-18 8-26 2-12-6-22 0Z"
          fill="#FBF3E2"
        />
        {/* swirl ribbon */}
        <path d="M30 170c40-22 70 10 100-4s50-26 80-8" stroke="#FBF3E2" strokeOpacity="0.35" strokeWidth="7" fill="none" />
        <path d="M30 266c40-18 70 8 100-6s50-22 80-6" stroke="#000" strokeOpacity="0.1" strokeWidth="10" fill="none" />
        <rect x="30" y="118" width="180" height="182" fill={`url(#cu${uid})`} />
      </g>

      {/* brand badge */}
      <circle cx="120" cy="206" r="34" fill="#FBF3E2" opacity="0.95" />
      <image href="/brand/logo.png" x="87" y="173" width="66" height="66" clipPath={`url(#lg${uid})`} preserveAspectRatio="xMidYMid slice" />
      <text
        x="120"
        y="260"
        textAnchor="middle"
        fill="#FBF3E2"
        style={{ fontFamily: "var(--font-display)", fontSize: name.length > 14 ? 12 : name.length > 9 ? 14.5 : 17, fontWeight: 800 }}
      >
        {name}
      </text>
      <text x="120" y="276" textAnchor="middle" fill="#FBF3E2" fillOpacity="0.75" style={{ fontSize: 8.5, letterSpacing: 2, fontWeight: 700 }}>
        {size.toUpperCase()}
      </text>

      {/* rim */}
      <rect x="32" y="114" width="176" height="14" rx="7" fill="#FBF3E2" />
      <rect x="32" y="122" width="176" height="6" rx="3" fill="#000" opacity="0.08" />
      <ellipse cx="120" cy="117" rx="80" ry="4" fill="#3b2314" opacity="0.12" />

      {/* scoop */}
      <g clipPath={`url(#sp${uid})`}>
        <path d={scoopPath} fill={`url(#sc${uid})`} />
        <path d={scoopPath} fill={`url(#sb${uid})`} />
        {/* soft creamy swirl fold */}
        <path
          d="M54 94 C78 76 116 74 148 86 C168 93 184 86 196 76"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.34"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M66 72 C76 52 100 44 124 47"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.65"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <ellipse cx="86" cy="58" rx="14" ry="6.5" transform="rotate(-22 86 58)" fill="#fff" opacity="0.36" />
        {theme.bits && (
          <g fill={theme.bits}>
            {bits.map((b, i) => (
              <ellipse key={i} cx={b.x} cy={b.y} rx={b.s} ry={b.s * 0.68} transform={`rotate(${b.rot} ${b.x} ${b.y})`} opacity={0.45} />
            ))}
          </g>
        )}
      </g>
    </svg>
  );
}
