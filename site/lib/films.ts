// Build-time loader for content/video-map.json (German: content/de/video-map.json): which HTML film plays where
// (docs/concept/demos/page-map.md). German films sit in public/videos-de/ (P1-WP-12).
import type { Locale } from "./locales";
import { readContentJson } from "./content";

export interface FilmRef {
  film: string; // folder name under public/videos/ (German: public/videos-de/)
  cut: "agency" | "inhouse" | "one";
  src: string; // iframe address, e.g. /videos/ats-and-ai/?embed=1&v=inhouse
  title: string; // iframe title
}

type VideoMap = Record<string, string | FilmRef | FilmRef[]>;
const maps: Partial<Record<Locale, VideoMap>> = {};
const videoMap = (locale: Locale): VideoMap =>
  (maps[locale] ??= readContentJson<VideoMap>(locale, "video-map.json"));

export function filmFor(key: string, locale: Locale = "en"): FilmRef {
  const entry = videoMap(locale)[key];
  if (!entry || typeof entry === "string" || Array.isArray(entry))
    throw new Error(`${key}: no video entry in content/video-map.json`);
  return entry;
}

export function homeTiles(locale: Locale = "en"): FilmRef[] {
  const tiles = videoMap(locale)["home-tiles"];
  if (!Array.isArray(tiles) || tiles.length !== 8)
    throw new Error("content/video-map.json: home-tiles must list 8 films");
  return tiles;
}
