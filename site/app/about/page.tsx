// About page. Text lives in content/about.json.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BookingLink } from "../../components/booking-link";
import { SiteFooter } from "../../components/site-footer";
import { SiteHeader } from "../../components/site-header";
import { HeroScroll } from "../../components/static-pages/hero-scroll";
import { PageHero } from "../../components/static-pages/page-hero";
import { pageMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/page-json-ld";
import { pageBooking } from "../../lib/page-booking";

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
const data = JSON.parse(
  readFileSync(join(process.cwd(), "content", "about.json"), "utf8"),
) as About;
const html = (value: string) => ({ __html: value });

export const metadata = pageMetadata("about");

export default function Page() {
  const booking = pageBooking("about");
  return (
    <>
      <SiteHeader
        buttonLabel="Make AI work for your recruitment team"
        bookingHref={booking.url}
        bookingArea={booking.area}
      />
      <main id="main">
        <PageHero
          crumb="About"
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
          <SiteFooter />
        </section>
        <PageJsonLd id="about" />
      </main>
      <HeroScroll />
    </>
  );
}
