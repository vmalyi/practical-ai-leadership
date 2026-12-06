// VideoSlot: the hero video placeholder of the design (`a.hero-demo.pal-video.demo-ph`).
//   <VideoSlot film="application-screening" file="application-screening-in-house.mp4"
//              ariaLabel="Play the demo video: ..." className="hero-demo pal-video demo-ph">
//     <span className="scene-bg"></span><span className="play">Watch the demo</span>
//   </VideoSlot>
// `film` and `file` come from content/video-map.json (docs/concept/demos/page-map.md).
// Build time check: if public/videos/<film>/<file> exists, the tile is a link to the MP4 that plays in place
// (VideoTile). If the file is not delivered yet, the same markup renders as a non-link <span role="img">
// (no "#", no broken link). The poster is public/videos/<film>/<file without .mp4>-poster.jpg.
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { VideoTile } from "./video-tile";

export function VideoSlot({
  film,
  file,
  ariaLabel,
  className = "hero-demo pal-video demo-ph",
  children,
}: {
  film: string;
  file: string;
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}) {
  const delivered = existsSync(
    join(process.cwd(), "public", "videos", film, file),
  );
  if (!delivered) {
    return (
      <span
        className={className}
        role="img"
        aria-label={ariaLabel}
        data-video={film}
      >
        {children}
      </span>
    );
  }
  return (
    <VideoTile
      film={film}
      file={file}
      ariaLabel={ariaLabel}
      className={className}
    >
      {children}
    </VideoTile>
  );
}
