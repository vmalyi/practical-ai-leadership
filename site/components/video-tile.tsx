"use client";
// VideoTile: a demo tile of the home page's challenges block (`a.ch-demo`, the design's button-like preview).
//   <VideoTile film="..." src="/videos/<film>/?embed=1" title="Demo video: ...">
//     <span className="ch-demo-bar">...</span><span className="ch-demo-play">...</span>
//   </VideoTile>
// Without JavaScript the tile is a link to the film page. With JavaScript a click swaps the tile in place for
// the lazy film iframe in the same box (the film autoplays because it is on screen) and moves focus to it.
// The link has no aria-label: its name is its visible text ("Demo: sourcing Watch the demo"), which keeps
// the accessible name equal to the visible label (Lighthouse audit label-content-name-mismatch).
// Analytics seam: the click that opens a tile dispatches the window event "pal:video-play" ({ film, page }) once
// (the link is gone afterwards). Only the 8 home tiles send it; the hero films send no play event.
// Inside the home challenge tabs (TabPaneStateContext) the tile of the item open at the start waits for a click.
// Once the visitor has switched items, the tile of every pane that opens swaps for its film at once, with no
// click and no focus move, and sends NO "pal:video-play" event (only a visitor click does).
import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { TabPaneStateContext } from "./tab-pane-state";

export function VideoTile({
  film,
  src,
  title,
  className = "ch-demo",
  children,
}: {
  film: string;
  src: string;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const announced = useRef(false);
  const pane = useContext(TabPaneStateContext);
  const [byClick, setByClick] = useState(false);
  // Only a real click announces a play. A switch that starts the film by itself sends no event.
  const openFilm = (clicked: boolean) => {
    if (announced.current) return;
    announced.current = true;
    if (clicked)
      window.dispatchEvent(
        new CustomEvent("pal:video-play", {
          detail: { film, page: location.pathname },
        }),
      );
    setOpen(true);
  };
  const autoStart = pane !== null && pane.active && pane.switched;
  useEffect(() => {
    if (autoStart) openFilm(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);
  if (open)
    return (
      <OpenTile
        film={film}
        src={src}
        title={title}
        className={className}
        focusFrame={byClick}
      />
    );
  return (
    <a
      className={className}
      href={src}
      data-video={film}
      onClick={(event) => {
        event.preventDefault();
        setByClick(true);
        openFilm(true);
      }}
    >
      {children}
    </a>
  );
}

function OpenTile({
  film,
  src,
  title,
  className,
  focusFrame,
}: {
  film: string;
  src: string;
  title: string;
  className: string;
  focusFrame: boolean;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (focusFrame) frame.current?.focus();
  }, [focusFrame]);
  return (
    <div className={`${className} is-film`} data-video={film}>
      <iframe
        ref={frame}
        src={src}
        title={title}
        loading="lazy"
        style={{ width: "100%", aspectRatio: "16/9", border: 0 }}
      />
    </div>
  );
}
