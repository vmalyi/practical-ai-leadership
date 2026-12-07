"use client";
// HomeCarousel: the home page's "problem" section (`section.problem` with the LinkedIn post strip).
// Same behaviour as the shared PostCarousel, but the home design has a lead paragraph under the h2
// and highlighted quotes (`<mark>`), which the shared component does not render. Text fields end in
// `Html` and are trusted build-time content.
import { useRef } from "react";
import type { Locale } from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";

export interface HomePost {
  initials: string;
  name: string;
  roleHtml: string;
  textHtml: string;
  url: string;
}

const html = (value: string) => ({ __html: value });

export function HomeCarousel({
  h2,
  leadHtml,
  carouselAriaLabel,
  posts,
  locale = "en",
}: {
  h2: string;
  leadHtml: string;
  carouselAriaLabel: string;
  posts: HomePost[];
  locale?: Locale;
}) {
  const LABELS = uiStrings(locale);
  const car = useRef<HTMLDivElement>(null);
  const step = () => {
    const post = car.current?.querySelector(".post");
    return post ? post.getBoundingClientRect().width + 16 : 300;
  };
  const scroll = (direction: 1 | -1, smooth: boolean) =>
    car.current?.scrollBy({
      left: direction * step(),
      behavior: smooth ? "smooth" : "auto",
    });

  return (
    <section className="problem" aria-labelledby="problem-title">
      <div className="container">
        <div className="carhead">
          <div>
            <h2 id="problem-title">{h2}</h2>
            <p className="lead" dangerouslySetInnerHTML={html(leadHtml)} />
          </div>
          <div className="carnav">
            <button
              type="button"
              id="cprev"
              aria-label={LABELS.carouselPrevAria}
              onClick={() => scroll(-1, true)}
            >
              {LABELS.carouselPrev}
            </button>
            <button
              type="button"
              id="cnext"
              aria-label={LABELS.carouselNextAria}
              onClick={() => scroll(1, true)}
            >
              {LABELS.carouselNext}
            </button>
          </div>
        </div>
        <div
          className="car"
          id="car"
          ref={car}
          tabIndex={0}
          aria-label={carouselAriaLabel}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              scroll(1, false);
              event.preventDefault();
            }
            if (event.key === "ArrowLeft") {
              scroll(-1, false);
              event.preventDefault();
            }
          }}
        >
          {posts.map((post) => (
            <article className="post" key={post.url}>
              <div className="li-head">
                <span className="av">{post.initials}</span>
                <div>
                  <b>{post.name}</b>
                  <small dangerouslySetInnerHTML={html(post.roleHtml)} />
                </div>
                <span className="li-in" aria-hidden="true">
                  {LABELS.linkedinBadge}
                </span>
              </div>
              <p
                className="ptext"
                dangerouslySetInnerHTML={html(post.textHtml)}
              />
              <div className="li-foot">
                <a href={post.url} target="_blank" rel="noopener">
                  {LABELS.postSource}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
