// LegalPage: imprint and privacy. The inner HTML of `section.legal-sec > .container` comes
// verbatim from content/<name>.html (read at build time). The footer sits after the legal
// section, directly inside <main>, as in the design.
import type { ReactNode } from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { PageHero } from "./page-hero";
import { HeroScroll } from "./hero-scroll";

export function LegalPage({
  name,
  crumb,
  h1,
  booking,
  children,
}: {
  name: "imprint" | "privacy";
  crumb: string;
  h1: string;
  booking: { area: string; url: string };
  children?: ReactNode;
}) {
  const body = readFileSync(
    join(process.cwd(), "content", `${name}.html`),
    "utf8",
  );
  return (
    <>
      <SiteHeader
        buttonLabel="Make AI work for your recruitment team"
        bookingHref={booking.url}
        bookingArea={booking.area}
      />
      <main id="main">
        <PageHero crumb={crumb} h1={h1} />
        <section className="legal-sec" aria-labelledby="hero-title">
          <div
            className="container"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </section>
        <SiteFooter />
        {children}
      </main>
      <HeroScroll />
    </>
  );
}
