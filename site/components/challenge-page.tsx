// ChallengePageView: the 13 sections of a challenge page, rendered from one content JSON.
//   <ChallengePageView page={json} shared={shared} booking={{area, url}} video={{film, cut, src, title}} pageUrl="https://..." />
// Server component. Same markup as the designed page; differences: booking links instead of "#", no Resources
// link, the ask prompt with the final URL, the video slot, the mobile menu, `id="main"` on <main> (skip link target).
// Fields ending in `Html` are trusted build-time content and go in with dangerouslySetInnerHTML on the
// element the design uses.
import { HeroLead } from "./hero-lead";
import { Fragment } from "react";
import type { ChallengePage, Shared, Step, StackBox } from "../content/types";
import { AskAi } from "./ask-ai";
import { BookingLink } from "./booking-link";
import { PageJsonLd } from "@/components/page-json-ld";
import type { Locale } from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";
import { PostCarousel } from "./post-carousel";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { VideoSlot } from "./video-slot";
import type { FilmRef } from "../lib/films";

const html = (value: string) => ({ __html: value });
const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function SectionHead({
  id,
  h2,
  leadHtml,
}: {
  id: string;
  h2: string;
  leadHtml?: string | null;
}) {
  return (
    <div className="section-head">
      <div>
        <h2 id={id}>{h2}</h2>
        {leadHtml != null && (
          <p className="lead" dangerouslySetInnerHTML={html(leadHtml)} />
        )}
      </div>
    </div>
  );
}

function Steps({ className, steps }: { className: string; steps: Step[] }) {
  return (
    <div className={className}>
      {steps.map((step) => (
        <article key={step.h3}>
          <h3>{step.h3}</h3>
          <p dangerouslySetInnerHTML={html(step.html)} />
        </article>
      ))}
    </div>
  );
}

function Box({ box }: { box: StackBox }) {
  return (
    <div className={box.main ? "stack-box main" : "stack-box"}>
      <b>{box.title}</b>
      <span>{box.subtitle}</span>
      {box.bullets && (
        <ul>
          {box.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ChallengePageView({
  page,
  shared,
  booking,
  video,
  pageUrl,
  pageId,
  locale = "en",
}: {
  pageId: string;
  locale?: Locale;
  page: ChallengePage;
  shared: Shared;
  booking: { area: string; url: string };
  video: FilmRef;
  pageUrl: string;
}) {
  const C = shared.constants;
  const ui = uiStrings(locale);
  const {
    hero,
    problem,
    why,
    ba,
    works,
    stack,
    how,
    who,
    founder,
    faq,
    others,
    ask,
  } = page;
  return (
    <>
      <SiteHeader
        locale={locale}
        pageId={pageId}
        buttonLabel={page.headerButton}
        bookingHref={booking.url}
        bookingArea={booking.area}
      />
      <main id="main">
        <section className="hero ink" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div>
              <nav className="crumbs" aria-label={ui.breadcrumb}>
                <ol>
                  {C.crumbPrefix.map(([label, href]) => (
                    <li key={href}>
                      <a href={href}>{label}</a>
                    </li>
                  ))}
                  <li aria-current="page">{hero.crumbLabel}</li>
                </ol>
              </nav>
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
              film={video.film}
              src={video.src}
              title={video.title}
              className="hero-demo pal-video demo-ph"
            />
          </div>
        </section>

        <PostCarousel
          h2={problem.h2}
          carouselAriaLabel={problem.carouselAriaLabel}
          posts={problem.posts}
          locale={locale}
        />

        <section className="method light" aria-labelledby="why-title">
          <div className="container">
            <SectionHead id="why-title" h2={why.h2} leadHtml={why.leadHtml} />
            <Steps className="steps" steps={why.steps} />
          </div>
        </section>

        <section className="ba-sec" aria-labelledby="ba-title">
          <div className="container">
            <h2 id="ba-title">{ba.h2}</h2>
            <div className="ba" role="table" aria-label={ui.beforeAfter}>
              <div className="ba-row ba-head" role="row">
                <span role="columnheader">{C.baHeadBefore}</span>
                <span role="columnheader">{C.baHeadAfter}</span>
              </div>
              {ba.rows.map((row) => (
                <div className="ba-row" role="row" key={row.before}>
                  <span role="cell">{row.before}</span>
                  <span
                    role="cell"
                    dangerouslySetInnerHTML={html(row.afterHtml)}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="method light" aria-labelledby="works-title">
          <div className="container">
            <SectionHead id="works-title" h2={works.h2} />
            <Steps
              className={works.layout === "three" ? "steps three" : "steps"}
              steps={works.steps}
            />
          </div>
        </section>

        <section className="stack-sec" aria-labelledby="stack-title">
          <div className="container">
            <h2 id="stack-title">{stack.h2}</h2>
            <div
              className={
                stack.modifier === "main-last"
                  ? "stack stack-main-last"
                  : "stack"
              }
            >
              {stack.nodes.map((node, index) => (
                <Fragment key={index}>
                  {index > 0 && (
                    <span className="stack-arrow" aria-hidden="true">
                      {C.stackArrowText}
                    </span>
                  )}
                  {node.type === "box" ? (
                    <Box box={node} />
                  ) : (
                    <div className="stack-col">
                      {node.boxes.map((box) => (
                        <Box box={box} key={box.title} />
                      ))}
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
          </div>
        </section>

        <section className="method light how" aria-labelledby="how-title">
          <div className="container">
            <SectionHead id="how-title" h2={how.h2} />
            <Steps className="steps three" steps={how.steps} />
          </div>
        </section>

        <section className="who-sec" aria-labelledby="who-title">
          <div className="container">
            <SectionHead id="who-title" h2={who.h2} leadHtml={who.leadHtml} />
            <Steps className="steps who" steps={who.steps} />
          </div>
        </section>

        <section className="founder light" aria-labelledby="founder-title">
          <div className="container founder-grid">
            <div className="founder-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={founder.photo.alt}
                width={founder.photo.width}
                height={founder.photo.height}
                src={founder.photo.src}
              />
            </div>
            <div>
              <h2 id="founder-title">{founder.h2}</h2>
              {founder.paragraphsHtml.map((paragraph) => (
                <p key={paragraph} dangerouslySetInnerHTML={html(paragraph)} />
              ))}
              <div
                className="signature"
                dangerouslySetInnerHTML={html(
                  `<strong>${escapeHtml(founder.signature.name)}</strong><span>${escapeHtml(
                    founder.signature.role,
                  )}</span>${founder.signature.linksHtml}`,
                )}
              />
            </div>
          </div>
        </section>

        <section className="home-faq" aria-labelledby="faq-title">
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

        <section className="others light" aria-labelledby="others-title">
          <div className="container">
            <SectionHead id="others-title" h2={others.h2} />
            <div className="steps three">
              {others.cards.map((card) => (
                <article key={card.h3}>
                  <h3>{card.h3}</h3>
                  <p dangerouslySetInnerHTML={html(card.textHtml)} />
                  <p className="olinks">
                    {card.links.map((link, index) => (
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

        <AskAi
          h2={ask.h2}
          textHtml={ask.textHtml}
          prompt={ask.prompt}
          pageUrl={pageUrl}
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
        <PageJsonLd id={pageId} locale={locale} />
      </main>
    </>
  );
}
