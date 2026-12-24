import Link from "next/link";
import clsx from "clsx";

/** Brand lock-up: official THE CREAMY CO badge and name. */
export function Logo({ className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="THE CREAMY CO, home" className={clsx("flex shrink-0 items-center gap-3 whitespace-nowrap", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo.png" alt="" width={46} height={46} className="size-[46px] rounded-full" />
      <span className="text-[15px] font-semibold tracking-[0.06em] text-ink">THE CREAMY CO</span>
    </Link>
  );
}
