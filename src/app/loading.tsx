export default function Loading() {
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-cream" role="status" aria-label="Loading">
      <div className="relative grid size-24 place-items-center">
        <span className="absolute inset-0 animate-spin rounded-full border border-gold/30 border-t-gold [animation-duration:1.4s]" />
        <span className="grid size-16 place-items-center rounded-full bg-navy">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo.png" alt="" className="size-14 animate-pulse rounded-full" />
        </span>
      </div>
    </div>
  );
}
