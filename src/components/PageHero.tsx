import { StudioHero } from "./studio/Studio";

/** Opening of the simple pages. */
export function PageHero({ title, intro, children }: { title: React.ReactNode; intro?: string; children?: React.ReactNode }) {
  return <StudioHero title={title} intro={intro}>{children}</StudioHero>;
}
