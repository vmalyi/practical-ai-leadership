"use client";
// VideoTile: client part of VideoSlot (use VideoSlot, not this file). Renders the design's
// `a.hero-demo.pal-video.demo-ph` as a real link to the MP4 (works without JavaScript). On click it
// swaps the tile for a <video> of the same 16:9 box and announces the first play with the window
// event "pal:video-play" ({ film, page }).
import { useRef, useState, type ReactNode } from "react";

export function VideoTile({
  film,
  file,
  ariaLabel,
  className,
  children,
}: {
  film: string;
  file: string;
  ariaLabel: string;
  className: string;
  children: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  const announced = useRef(false);
  const src = `/videos/${film}/${file}`;
  const poster = `/videos/${film}/${file.replace(/\.mp4$/, "")}-poster.jpg`;

  if (playing) {
    return (
      <div className={className} data-video={film}>
        <video
          ref={(element) => element?.focus()}
          controls
          playsInline
          autoPlay
          muted
          poster={poster}
          src={src}
          aria-label={ariaLabel}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
          onPlay={() => {
            if (announced.current) return;
            announced.current = true;
            window.dispatchEvent(
              new CustomEvent("pal:video-play", {
                detail: { film, page: location.pathname },
              }),
            );
          }}
        />
      </div>
    );
  }

  return (
    <a
      className={className}
      href={src}
      data-video={film}
      aria-label={ariaLabel}
      onClick={(event) => {
        event.preventDefault();
        setPlaying(true);
      }}
    >
      {children}
    </a>
  );
}
