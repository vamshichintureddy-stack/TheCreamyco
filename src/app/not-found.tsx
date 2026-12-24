import Link from "next/link";
import { StudioHero } from "@/components/studio/Studio";

export default function NotFound() {
  return (
    <StudioHero pack="tub" title="This page isn't here" intro="The link may be old, or the address may have a typing mistake.">
      <Link href="/products" className="btn-primary">See all flavours</Link>
      <Link href="/" className="btn-ghost">Back to home</Link>
    </StudioHero>
  );
}
