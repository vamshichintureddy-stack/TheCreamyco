import clsx from "clsx";

/**
 * High-craft editorial vector illustration used when a product does not have uploaded photography.
 */
export function ScoopArt({
  accent = "#F6F0E5",
  kind = "cup",
  className,
  label,
}: {
  accent?: string;
  kind?: "cup" | "cone" | "tub";
  className?: string;
  label?: string;
}) {
  const id = accent.replace(/[^a-zA-Z0-9]/g, "") + kind;
  return (
    <svg
      viewBox="0 0 220 240"
      className={clsx("drop-shadow-[0_24px_34px_rgba(14,21,40,0.22)]", className)}
      role="img"
      aria-label={label || "Ice cream illustration"}
    >
      <defs>
        <radialGradient id={`scoop-${id}`} cx="34%" cy="28%" r="72%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="0.32" stopColor={accent} />
          <stop offset="0.82" stopColor={accent} />
          <stop offset="1" stopColor="#17213d" stopOpacity="0.22" />
        </radialGradient>
        <radialGradient id={`gloss-${id}`} cx="32%" cy="24%" r="48%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`cone-${id}`} x1="0" x2="1" y1="0" y2="0.4">
          <stop offset="0" stopColor="#c78d4a" />
          <stop offset="0.42" stopColor="#e8bf84" />
          <stop offset="0.78" stopColor="#d39a57" />
          <stop offset="1" stopColor="#9f6a30" />
        </linearGradient>
        <linearGradient id={`cup-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#10182d" />
          <stop offset="0.4" stopColor="#202e52" />
          <stop offset="1" stopColor="#0d1425" />
        </linearGradient>
        <linearGradient id={`gold-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a8935f" />
          <stop offset="0.5" stopColor="#e7d9b8" />
          <stop offset="1" stopColor="#b9a36f" />
        </linearGradient>
        <linearGradient id={`tub-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ede4d3" />
          <stop offset="0.45" stopColor="#fbf8f2" />
          <stop offset="1" stopColor="#dfd3be" />
        </linearGradient>
      </defs>

      {kind === "cone" && (
        <g>
          <ellipse cx="110" cy="225" rx="34" ry="6" fill="#10182d" opacity="0.16" />
          <clipPath id={`clip-${id}`}>
            <path d="M62 122 L110 222 L158 122 Z" />
          </clipPath>
          <path d="M62 122 L110 222 L158 122 Z" fill={`url(#cone-${id})`} />
          <g clipPath={`url(#clip-${id})`} stroke="#8d5a24" strokeWidth="1.6" opacity="0.42">
            <path d="M40 108l130 92M40 130l130 92M40 152l130 92M40 86l130 92M180 108L50 200M180 130L50 222M180 152L50 244M180 86L50 178" />
          </g>
          <path d="M62 122 Q110 130 158 122" stroke="#8d5a24" strokeWidth="2.5" fill="none" opacity="0.5" />
        </g>
      )}

      {kind === "cup" && (
        <g>
          <ellipse cx="110" cy="224" rx="50" ry="7" fill="#10182d" opacity="0.18" />
          <path d="M52 126h116l-13 84c-1.5 8-8 13-16 13H81c-8 0-14.5-5-16-13Z" fill={`url(#cup-${id})`} />
          <path d="M50 124h120l-2 15H52Z" fill={`url(#gold-${id})`} />
          <rect x="74" y="160" width="72" height="32" rx="16" fill="none" stroke="#c9b68d" strokeWidth="1.1" opacity="0.65" />
          <text x="110" y="180" textAnchor="middle" fontFamily="Georgia, serif" fontSize="10" letterSpacing="3" fill="#e7d9b8">
            CREAMY CO
          </text>
        </g>
      )}

      {kind === "tub" && (
        <g>
          <ellipse cx="110" cy="220" rx="76" ry="9" fill="#10182d" opacity="0.2" />
          <path d="M36 120h148l-11 88c-1.5 7-7 11-14 11H61c-7 0-12.5-4-14-11Z" fill={`url(#tub-${id})`} stroke="#17213d" strokeWidth="1.5" />
          <rect x="33" y="109" width="154" height="16" rx="8" fill={`url(#cup-${id})`} />
          <rect x="33" y="122" width="154" height="3" fill={`url(#gold-${id})`} />
          <rect x="60" y="148" width="100" height="44" rx="22" fill={accent} opacity="0.88" stroke="#17213d" strokeWidth="0.9" />
          <text x="110" y="174" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9.5" letterSpacing="2.4" fill="#17213d" fontWeight="600">
            THE CREAMY CO
          </text>
        </g>
      )}

      {kind !== "tub" && (
        <g>
          <path
            d="M50 124c-7-36 19-70 60-70s67 34 60 70c-8 5-14-4-23 3s-13 11-22 4-13-8-22-1-15 6-24 0-16 0-29-6Z"
            fill={`url(#scoop-${id})`}
          />
          <ellipse cx="102" cy="86" rx="34" ry="22" fill={`url(#gloss-${id})`} />
          <path d="M68 88c8-13 22-20 38-18" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity="0.65" />
          {/* subtle gold leaf accent */}
          <path d="M126 70l6-3 2 6-5 2z" fill="#e7d9b8" opacity="0.9" />
        </g>
      )}

      {kind === "tub" && (
        <g>
          <path d="M56 110c6-30 25-46 54-46s48 16 54 46Z" fill={`url(#scoop-${id})`} />
          <ellipse cx="102" cy="84" rx="28" ry="15" fill={`url(#gloss-${id})`} />
          <path d="M74 84c8-9 19-12 31-10" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
        </g>
      )}
    </svg>
  );
}
