import Link from "next/link";
import clsx from "clsx";

/** Brand lock-up: official THE CREAMY CO badge + playful wordmark. */
export function Logo({ light = false, className, compact = false }: { light?: boolean; className?: string; compact?: boolean }) {
  return (
    <Link href="/" aria-label="THE CREAMY CO — Home" className={clsx("group flex shrink-0 items-center gap-2.5 whitespace-nowrap", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/logo.png"
        alt=""
        width={44}
        height={44}
        className="size-11 rounded-full shadow-md ring-2 ring-white/70 transition-transform duration-500 group-hover:rotate-[-10deg]"
      />
      {!compact && (
        <span className={clsx("creamy text-[19px] leading-none sm:text-[21px]", light ? "text-white text-lift" : "text-ink")}>
          The Creamy Co
        </span>
      )}
    </Link>
  );
}
