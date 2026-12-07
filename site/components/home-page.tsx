// HomePageView: the home page, rendered from content/home.json (types below).
//   <HomePageView page={json} booking={{area, url}} videos={{hero, tiles}} />
// Server component. Same markup as the designed index.html; differences: booking links instead of "#",
// no Resources link, final addresses, VideoSlot (lazy film iframe) for the hero film and VideoTile for the
// 8 demo tiles (`a.ch-demo`, a link to the film that swaps for the iframe on click), `id="main"`.
// The films come from content/video-map.json (`videos` prop). Fields ending in `Html` are trusted
// build-time content.
import { HeroLead } from "./hero-lead";
import { PageJsonLd } from "@/components/page-json-ld";
import { BookingLink } from "./booking-link";
import { AskAi } from "./ask-ai";
import { ChallengeTabs } from "./home/challenge-tabs";
import { HomeCarousel, type HomePost } from "./home/home-carousel";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { VideoSlot } from "./video-slot";
import { VideoTile } from "./video-tile";
import type { FilmRef } from "../lib/films";
import { SITE_ORIGIN } from "./labels";
import { addressOf, type Locale } from "@/lib/locales";

interface Step {
  h3: string;
  html: string;
}
export interface HomePage {
  meta: { title: string; description: string };
  headerButton: string;
  hero: {
    h1: string;
    leadHtml: string;
    button: string;
    audience: string;
    videoAriaLabel: string;
    playLabel: string;
  };
  problem: {
    h2: string;
    leadHtml: string;
    carouselAriaLabel: string;
    posts: HomePost[];
  };
  why: {
    h2: string;
    leadHtml: string;
    cards: { h3: string; textHtml: string; srcHtml: string }[];
  };
  challenges: {
    h2: string;
    leadHtml: string;
    ariaLabel: string;
    playLabel: string;
    items: {
      label: string;
      demoLabel: string;
      demoAria: string;
      textHtml: string;
      linksHtml: string;
    }[];
  };
  how: { h2: string; steps: Step[] };
  founder: {
    h2: string;
    alt: string;
    paragraphsHtml: string[];
    signature: { name: string; role: string; linkLabel: string };
  };
  faq: { h2: string; items: { q: string; aHtml: string }[] };
  ask: { h2: string; textHtml: string; prompt: string };
  final: { h2: string; leadHtml: string; button: string };
}

const html = (value: string) => ({ __html: value });

export function HomePageView({
  page,
  booking,
  videos,
  locale = "en",
}: {
  locale?: Locale;
  page: HomePage;
  booking: { area: string; url: string };
  videos: { hero: FilmRef; tiles: FilmRef[] };
}) {
  const { hero, problem, why, challenges, how, founder, faq, ask } = page;
  return (
    <>
      <SiteHeader
        locale={locale}
        pageId="home"
        buttonLabel={page.headerButton}
        bookingHref={booking.url}
        bookingArea={booking.area}
      />
      <main id="main">
        <section className="hero ink" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div>
              <h1 id="hero-title">{hero.h1}</h1>
              <HeroLead leadHtml={hero.leadHtml} />
              <BookingLink
                className="button"
                href={booking.url}
                area={booking.area}
                placement="hero"
              >
                {hero.button}
              </BookingLink>
              <p className="audience">{hero.audience}</p>
            </div>
            <VideoSlot
              film={videos.hero.film}
              src={videos.hero.src}
              title={videos.hero.title}
              className="hero-demo pal-video demo-ph"
            />
          </div>
        </section>

        <HomeCarousel
          h2={problem.h2}
          leadHtml={problem.leadHtml}
          carouselAriaLabel={problem.carouselAriaLabel}
          posts={problem.posts}
          locale={locale}
        />

        <section className="method light" aria-labelledby="why-title">
          <div className="container">
            <div className="section-head split">
              <div>
                <h2 id="why-title">{why.h2}</h2>
              </div>
              <div>
                <p
                  className="lead"
                  dangerouslySetInnerHTML={html(why.leadHtml)}
                />
              </div>
            </div>
            <div className="steps three facts">
              {why.cards.map((card) => (
                <article key={card.h3}>
                  <h3>{card.h3}</h3>
                  <p dangerouslySetInnerHTML={html(card.textHtml)} />
                  <p
                    className="src"
                    dangerouslySetInnerHTML={html(card.srcHtml)}
                  />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="problem challenges" aria-labelledby="ch-title">
          <div className="container">
            <div className="section-head split">
              <div>
                <h2 id="ch-title">{challenges.h2}</h2>
              </div>
              <div>
                <p
                  className="lead"
                  dangerouslySetInnerHTML={html(challenges.leadHtml)}
                />
              </div>
            </div>
            <ChallengeTabs
              ariaLabel={challenges.ariaLabel}
              items={challenges.items.map((item, index) => ({
                label: item.label,
                pane: (
                  <>
                    <VideoTile
                      film={videos.tiles[index].film}
                      src={videos.tiles[index].src}
                      title={videos.tiles[index].title}
                      className="ch-demo"
                    >
                      <span className="ch-demo-bar">
                        <i></i>
                        <i></i>
                        <i></i>
                        <span>{item.demoLabel}</span>
                      </span>
                      <span className="ch-demo-play">
                        {challenges.playLabel}
                      </span>
                    </VideoTile>
                    <p dangerouslySetInnerHTML={html(item.textHtml)} />
                    <div
                      className="ch-links"
                      dangerouslySetInnerHTML={html(item.linksHtml)}
                    />
                  </>
                ),
              }))}
            />
          </div>
        </section>

        <section className="method light how" aria-labelledby="how-title">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="how-title">{how.h2}</h2>
              </div>
            </div>
            <div className="steps three">
              {how.steps.map((step) => (
                <article key={step.h3}>
                  <h3>{step.h3}</h3>
                  <p dangerouslySetInnerHTML={html(step.html)} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="founder" aria-labelledby="founder-title">
          <div className="container founder-grid">
            <div className="founder-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={founder.alt}
                width={400}
                height={400}
                src="/images/viktor-malyi.webp"
              />
            </div>
            <div>
              <h2 id="founder-title">{founder.h2}</h2>
              {founder.paragraphsHtml.map((paragraph) => (
                <p key={paragraph} dangerouslySetInnerHTML={html(paragraph)} />
              ))}
              <div className="signature">
                <strong>{founder.signature.name}</strong>
                <span>{founder.signature.role}</span>
                <a href={addressOf("about", locale)}>
                  {founder.signature.linkLabel}
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="home-faq light" aria-labelledby="faq-title">
          <div className="container">
            <h2 id="faq-title">{faq.h2}</h2>
            <div className="home-faq-list">
              {faq.items.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p dangerouslySetInnerHTML={html(item.aHtml)} />
                </details>
              ))}
            </div>
          </div>
        </section>

        <AskAi
          h2={ask.h2}
          textHtml={ask.textHtml}
          prompt={ask.prompt}
          pageUrl={`${SITE_ORIGIN}${addressOf("home", locale)}`}
          locale={locale}
        />

        <section className="final ink" aria-labelledby="final-title">
          <div className="container final-inner">
            <h2 id="final-title">{page.final.h2}</h2>
            <p
              className="lead"
              dangerouslySetInnerHTML={html(page.final.leadHtml)}
            />
            <BookingLink
              className="button"
              href={booking.url}
              area={booking.area}
              placement="final"
            >
              {page.final.button}
            </BookingLink>
          </div>
          <SiteFooter locale={locale} />
        </section>
        <PageJsonLd id="home" locale={locale} />
      </main>
    </>
  );
}
