import { PageHero } from "./PageHero";
import { SITE } from "@/lib/site";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Policies" title={title} intro="Last updated: 5 December 2026" />
      <article className="container-x prose-legal max-w-3xl py-16">
        {children}
        <h2>Contact us</h2>
        <p>
          THE CREAMY CO, {SITE.addressLines.join(" ")}
          <br />
          Phone: <a href={`tel:+91${SITE.phone}`}>{SITE.phone}</a> / <a href={`tel:+91${SITE.phone2}`}>{SITE.phone2}</a> · Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      </article>
    </>
  );
}
