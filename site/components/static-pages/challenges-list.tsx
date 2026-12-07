// ChallengesListView: the recruitment challenges list in one language (P1-WP-12). Text lives in
// content/challenges-list.json (German: content/de/challenges-list.json).
import { Fragment } from "react";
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

interface Item {
  h3: string;
  textHtml: string;
  links: { href: string; label: string }[];
}
interface List {
  meta: { title: string; description: string };
  hero: { h1: string; leadHtml: string };
  groups: { id: string; light: boolean; h2: string; items: Item[] }[];
  final: { h2: string; leadHtml: string; button: string };
}
const html = (value: string) => ({ __html: value });

export function ChallengesListView({ locale }: { locale: Locale }) {
  const data = readContentJson<List>(locale, "challenges-list.json");
  const ui = uiStrings(locale);
  const booking = pageBooking("challenges");
  return (
    <>
      <SiteHeader
        locale={locale}
        pageId="challenges"
        buttonLabel={ui.makeAiWork}
        bookingHref={booking.url}
        bookingArea={booking.area}
      />
      <main id="main">
        <PageHero
          locale={locale}
          crumb={ui.challenges}
          h1={data.hero.h1}
          leadHtml={data.hero.leadHtml}
        />
        {data.groups.map((group) => (
          <section
            className={group.light ? "clist-sec light" : "clist-sec"}
            aria-labelledby={`${group.id}-title`}
            key={group.id}
          >
            <div className="container">
              <h2 id={`${group.id}-title`}>{group.h2}</h2>
              <div className="clist">
                {group.items.map((item) => (
                  <article className="clist-item" key={item.h3}>
                    <div>
                      <h3>{item.h3}</h3>
                      <p dangerouslySetInnerHTML={html(item.textHtml)} />
                    </div>
                    <p className="olinks">
                      {item.links.map((link, index) => (
                        <Fragment key={link.href}>
                          {index > 0 && " "}
                          <a href={link.href}>{link.label}</a>
                        </Fragment>
                      ))}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ))}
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
        <PageJsonLd id="challenges" locale={locale} />
      </main>
      <HeroScroll />
    </>
  );
}
