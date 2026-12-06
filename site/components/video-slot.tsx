"use client";
// VideoSlot: the hero film slot of the design (`div.hero-demo.pal-video.demo-ph`). The films are HTML
// animations in public/videos/<film>/ (docs/concept/demos/page-map.md); the slot holds a lazy iframe:
//   <VideoSlot film="home-film" src="/videos/home-film/?embed=1" title="Demo video: ..." className="hero-demo pal-video demo-ph" />
// `film`, `src` and `title` come from content/video-map.json. The film (?embed=1) plays only while at least
// half of it is on screen, so the slot needs no script to start it.
// Analytics seam: when the film first plays, the slot dispatches the window event "pal:video-play"
// ({ film, page }) once. What the film exposes (same origin): its pause button `#emb` shows "Pause" while
// the film plays. If a film has no such button, the event fires when the iframe is first half visible.
import { useEffect, useRef } from "react";

export const FILM_FRAME_STYLE = {
  width: "100%",
  aspectRatio: "16/9",
  border: 0,
} as const;

/** Announces the first play of the film in `frame` once, through the "pal:video-play" window event. */
export function useFilmPlayEvent(film: string) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    let announced = false;
    let observer: MutationObserver | undefined;
    let visibility: IntersectionObserver | undefined;
    const announce = () => {
      if (announced) return;
      announced = true;
      observer?.disconnect();
      visibility?.disconnect();
      window.dispatchEvent(
        new CustomEvent("pal:video-play", {
          detail: { film, page: location.pathname },
        }),
      );
    };
    const attach = () => {
      const doc = iframe.contentDocument;
      if (!doc || announced || doc.location.href === "about:blank") return;
      const button = doc.getElementById("emb");
      if (button) {
        const check = () => {
          if (button.textContent === "Pause") announce();
        };
        observer?.disconnect();
        observer = new MutationObserver(check);
        observer.observe(button, {
          childList: true,
          characterData: true,
          subtree: true,
        });
        check();
      } else {
        visibility?.disconnect();
        visibility = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) announce();
          },
          { threshold: 0.5 },
        );
        visibility.observe(iframe);
      }
    };
    iframe.addEventListener("load", attach);
    attach(); // the frame may have loaded before this effect ran
    return () => {
      iframe.removeEventListener("load", attach);
      observer?.disconnect();
      visibility?.disconnect();
    };
  }, [film]);
  return frame;
}

export function VideoSlot({
  film,
  src,
  title,
  className = "hero-demo pal-video demo-ph",
}: {
  film: string;
  src: string;
  title: string;
  className?: string;
}) {
  const frame = useFilmPlayEvent(film);
  return (
    <div className={className} data-video={film}>
      <iframe
        ref={frame}
        src={src}
        title={title}
        loading="lazy"
        style={FILM_FRAME_STYLE}
      />
    </div>
  );
}
