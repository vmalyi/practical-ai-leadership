// Build-time loader for content/video-map.json: which HTML film plays where (docs/concept/demos/page-map.md).
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface FilmRef {
  film: string; // folder name under public/videos/
  cut: "agency" | "inhouse" | "one";
  src: string; // iframe address, e.g. /videos/ats-and-ai/?embed=1&v=inhouse
  title: string; // iframe title
}

const videoMap = JSON.parse(
  readFileSync(join(process.cwd(), "content", "video-map.json"), "utf8"),
) as Record<string, string | FilmRef | FilmRef[]>;

export function filmFor(key: string): FilmRef {
  const entry = videoMap[key];
  if (!entry || typeof entry === "string" || Array.isArray(entry))
    throw new Error(`${key}: no video entry in content/video-map.json`);
  return entry;
}

export function homeTiles(): FilmRef[] {
  const tiles = videoMap["home-tiles"];
  if (!Array.isArray(tiles) || tiles.length !== 8)
    throw new Error("content/video-map.json: home-tiles must list 8 films");
  return tiles;
}
