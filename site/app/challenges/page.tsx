// Recruitment challenges list. Text lives in content/challenges-list.json.
import { Fragment } from "react";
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
const data = JSON.parse(
  readFileSync(join(process.cwd(), "content", "challenges-list.json"), "utf8"),
) as List;
const html = (value: string) => ({ __html: value });

export const metadata = pageMetadata("challenges");

export default function Page() {
  const booking = pageBooking("challenges");
  return (
    <>
      <SiteHeader
        buttonLabel="Make AI work for your recruitment team"
        bookingHref={booking.url}
        bookingArea={booking.area}
      />
      <main id="main">
        <PageHero
          crumb="Recruitment challenges"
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
          <SiteFooter />
        </section>
        <PageJsonLd id="challenges" />
      </main>
      <HeroScroll />
    </>
  );
}
