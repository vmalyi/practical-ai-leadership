// AboutPageView: the About page in one language (P1-WP-12). Text lives in content/about.json (German:
// content/de/about.json). Routes: app/about/page.tsx and app/de/ueber-mich/page.tsx.
import { BookingLink } from "../booking-link";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { HeroScroll } from "./hero-scroll";
import { PageHero } from "./page-hero";
import { PageJsonLd } from "@/components/page-json-ld";
import { readContentJson } from "@/lib/content";
import type { Locale } from "@/lib/locales";
import { pageBooking } from "@/lib/page-booking";
import { uiStrings } from "@/lib/ui-strings";

interface About {
  meta: { title: string; description: string };
  hero: { h1: string; leadHtml: string };
  founder: {
    ariaLabel: string;
    alt: string;
    paragraphsHtml: string[];
    linkedin: { text: string; url: string };
  };
  help: { h2: string; paragraphsHtml: string[] };
  final: { h2: string; leadHtml: string; button: string };
}
const html = (value: string) => ({ __html: value });

export function AboutPageView({ locale }: { locale: Locale }) {
  const data = readContentJson<About>(locale, "about.json");
  const ui = uiStrings(locale);
  const booking = pageBooking("about");
  return (
    <>
      <SiteHeader
        locale={locale}
        pageId="about"
        buttonLabel={ui.makeAiWork}
        bookingHref={booking.url}
        bookingArea={booking.area}
      />
      <main id="main">
        <PageHero
          locale={locale}
          crumb={ui.about}
          h1={data.hero.h1}
          leadHtml={data.hero.leadHtml}
        />
        <section
          className="founder about-hist"
          aria-label={data.founder.ariaLabel}
        >
          <div className="container founder-grid">
            <div className="founder-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={data.founder.alt}
                width={400}
                height={400}
                src="/images/viktor-malyi.webp"
              />
            </div>
            <div className="prose">
              {data.founder.paragraphsHtml.map((paragraph) => (
                <p key={paragraph} dangerouslySetInnerHTML={html(paragraph)} />
              ))}
              <p className="founder-link">
                <a href={data.founder.linkedin.url} rel="me noopener">
                  {data.founder.linkedin.text} &rarr;
                </a>
              </p>
            </div>
          </div>
        </section>
        <section
          className="method light about-help"
          aria-labelledby="help-title"
        >
          <div className="container">
            <h2 id="help-title">{data.help.h2}</h2>
            <div className="prose">
              {data.help.paragraphsHtml.map((paragraph) => (
                <p key={paragraph} dangerouslySetInnerHTML={html(paragraph)} />
              ))}
            </div>
          </div>
        </section>
        <section className="final ink" aria-labelledby="final-title">
          <div className="container final-inner">
            <h2 id="final-title">{data.final.h2}</h2>
            <p
              className="lead"
              dangerouslySetInnerHTML={html(data.final.leadHtml)}
            />
            <BookingLink
              className="button"
              href={booking.url}
              area={booking.area}
              placement="final"
            >
              {data.final.button}
            </BookingLink>
          </div>
          <SiteFooter locale={locale} />
        </section>
        <PageJsonLd id="about" locale={locale} />
      </main>
      <HeroScroll />
    </>
  );
}
