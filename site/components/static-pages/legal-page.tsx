// LegalPage: imprint and privacy. The inner HTML of `section.legal-sec > .container` comes
// verbatim from content/<name>.html (read at build time); only the year after "©" becomes the year span of
// lib/copyright-year.ts (P1-WP-17). The footer sits after the legal
// section, directly inside <main>, as in the design.
import type { ReactNode } from "react";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { PageHero } from "./page-hero";
import { HeroScroll } from "./hero-scroll";
import { CopyrightYearSync } from "../copyright-year";
import { readContentText } from "@/lib/content";
import { buildYear, markCopyrightYear } from "@/lib/copyright-year";
import type { Locale } from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";

export function LegalPage({
  name,
  crumb,
  h1,
  booking,
  children,
  locale = "en",
}: {
  locale?: Locale;
  name: "imprint" | "privacy";
  crumb: string;
  h1: string;
  booking: { area: string; url: string };
  children?: ReactNode;
}) {
  // The imprint's "© <year>" gets the build year in a year span; CopyrightYearSync sets the current year (P1-WP-17).
  const body = markCopyrightYear(
    readContentText(locale, `${name}.html`),
    buildYear(),
    name === "imprint",
  );
  return (
    <>
      <SiteHeader
        locale={locale}
        pageId={name}
        buttonLabel={uiStrings(locale).makeAiWork}
        bookingHref={booking.url}
        bookingArea={booking.area}
      />
      <main id="main">
        <PageHero locale={locale} crumb={crumb} h1={h1} />
        <section className="legal-sec" aria-labelledby="hero-title">
          <div
            className="container"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </section>
        <SiteFooter locale={locale} />
        {children}
      </main>
      <HeroScroll />
      <CopyrightYearSync />
    </>
  );
}
