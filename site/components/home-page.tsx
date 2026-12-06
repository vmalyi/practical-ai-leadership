// HomePageView: the home page, rendered from content/home.json (types below).
//   <HomePageView page={json} booking={{area, url}} />
// Server component. Same markup as the designed index.html; differences: booking links instead of "#",
// no Resources link, final addresses, VideoSlot for the hero film and the 8 demo tiles, `id="main"`.
// The demo tiles (`a.ch-demo`) use VideoSlot with className="ch-demo": linked MP4 when the file is
// delivered, a non-link span with `data-video` until then. Fields ending in `Html` are trusted
// build-time content.
import { PageJsonLd } from "@/components/page-json-ld";
import { BookingLink } from "./booking-link";
import { AskAi } from "./ask-ai";
import { ChallengeTabs } from "./home/challenge-tabs";
import { HomeCarousel, type HomePost } from "./home/home-carousel";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { VideoSlot } from "./video-slot";
import { SITE_ORIGIN } from "./labels";

interface Video {
  film: string;
  file: string;
}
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
    video: Video;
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
      video: Video;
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
}: {
  page: HomePage;
  booking: { area: string; url: string };
}) {
  const { hero, problem, why, challenges, how, founder, faq, ask } = page;
  return (
    <>
      <SiteHeader
        buttonLabel={page.headerButton}
        bookingHref={booking.url}
        bookingArea={booking.area}
      />
      <main id="main">
        <section className="hero ink" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div>
              <h1 id="hero-title">{hero.h1}</h1>
              <p
                className="lead"
                dangerouslySetInnerHTML={html(hero.leadHtml)}
              />
              <BookingLink
                className="button"
                href={booking.url}
                area={booking.area}
              >
                {hero.button}
              </BookingLink>
              <p className="audience">{hero.audience}</p>
            </div>
            <VideoSlot
              film={hero.video.film}
              file={hero.video.file}
              ariaLabel={hero.videoAriaLabel}
              className="hero-demo pal-video"
            >
              <span className="scene-bg"></span>
              <span className="menu">
                <b>Claude</b>
                <span>File</span>
                <span>Edit</span>
                <span>View</span>
                <span>Window</span>
                <span>Help</span>
                <span>Tue 9:41</span>
              </span>{" "}
              <span className="win">
                <span className="bar">
                  <i style={{ background: "#ff5f57" }}></i>
                  <i style={{ background: "#febc2e" }}></i>
                  <i style={{ background: "#28c840" }}></i>
                </span>{" "}
                <span className="msg" style={{ display: "block" }}>
                  Screen the 212 new applications for the Senior Data Engineer
                  role and update the ATS.
                </span>{" "}
                <span className="ans" style={{ display: "block" }}>
                  <strong>212 checked.</strong> 31 fit the must-haves. 9
                  duplicates and 14 likely fake CVs are flagged for your review.
                  Each reason is saved in your ATS.
                </span>
              </span>{" "}
              <span className="play">{hero.playLabel}</span>
            </VideoSlot>
          </div>
        </section>

        <HomeCarousel
          h2={problem.h2}
          leadHtml={problem.leadHtml}
          carouselAriaLabel={problem.carouselAriaLabel}
          posts={problem.posts}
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
              items={challenges.items.map((item) => ({
                label: item.label,
                pane: (
                  <>
                    <VideoSlot
                      film={item.video.film}
                      file={item.video.file}
                      ariaLabel={item.demoAria}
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
                    </VideoSlot>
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
                <a href="/about/">{founder.signature.linkLabel}</a>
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
          pageUrl={`${SITE_ORIGIN}/`}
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
            >
              {page.final.button}
            </BookingLink>
          </div>
          <SiteFooter />
        </section>
        <PageJsonLd id="home" />
      </main>
    </>
  );
}
