"use client";
// VideoSlot: the hero film slot of the design (`div.hero-demo.pal-video.demo-ph`). The films are HTML
// animations in public/videos/<film>/ (docs/concept/demos/page-map.md); the slot holds a lazy iframe:
//   <VideoSlot film="home-film" src="/videos/home-film/?embed=1" title="Demo video: ..." className="hero-demo pal-video demo-ph" />
// `film`, `src` and `title` come from content/video-map.json. The film (?embed=1) plays only while at least
// half of it is on screen, so the slot needs no script to start it.
// The hero film sends no analytics event: it autoplays on screen, so a play event would only say the page was opened.
export const FILM_FRAME_STYLE = {
  width: "100%",
  aspectRatio: "16/9",
  border: 0,
} as const;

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
  return (
    <div className={className} data-video={film}>
      <iframe src={src} title={title} loading="lazy" style={FILM_FRAME_STYLE} />
    </div>
  );
}
