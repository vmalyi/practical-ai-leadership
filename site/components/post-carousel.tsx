"use client";
// PostCarousel: the "problem" section with the LinkedIn post carousel (`section.problem`).
//   <PostCarousel h2="..." carouselAriaLabel="..." posts={problem.posts} />
// Prev/next buttons scroll by one post (width + 16 px); ArrowLeft/ArrowRight do the same when the strip has focus.
import { useRef } from "react";
import type { Locale } from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";

export interface CarouselPost {
  initials: string;
  name: string;
  role: string;
  text: string;
  url: string;
}

export function PostCarousel({
  h2,
  carouselAriaLabel,
  posts,
  locale = "en",
}: {
  h2: string;
  carouselAriaLabel: string;
  posts: CarouselPost[];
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
                  <small>{post.role}</small>
                </div>
                <span className="li-in" aria-hidden="true">
                  {LABELS.linkedinBadge}
                </span>
              </div>
              <p className="ptext">{post.text}</p>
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
