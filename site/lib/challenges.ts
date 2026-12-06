// Build-time loaders for the challenge pages (content/challenges/<id>.json and the maps next to it).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ChallengePage, Shared } from "../content/types";
import { SITE_ORIGIN } from "../components/labels";

const content = join(process.cwd(), "content");
const readJson = <T>(...parts: string[]) =>
  JSON.parse(readFileSync(join(content, ...parts), "utf8")) as T;

export interface Booking {
  area: string;
  url: string;
  pageId: string;
}

export const shared = readJson<Shared>("shared.json");
export const bookingLinks =
  readJson<Record<string, Booking | string>>("booking-links.json");
const videoMap =
  readJson<Record<string, { film: string; file: string } | string>>(
    "video-map.json",
  );
const pages = readJson<{ pages: { id: string; address: string }[] }>(
  "pages.json",
).pages;

export function challengeSlugs(): string[] {
  return readdirSync(join(content, "challenges"))
    .filter((name) => name.endsWith(".json"))
    .map((name) => name.replace(/\.json$/, ""))
    .sort();
}

export function loadChallenge(slug: string): {
  page: ChallengePage;
  booking: Booking;
  video: { film: string; file: string };
  pageUrl: string;
} {
  const page = readJson<ChallengePage>("challenges", `${slug}.json`);
  const address = `/challenges/${slug}/`;
  const entry = pages.find((item) => item.address === address);
  if (!entry || page.finalAddress !== address) {
    throw new Error(`${slug}: address not in content/pages.json`);
  }
  const booking = bookingLinks[slug];
  const video = videoMap[slug];
  if (!booking || typeof booking === "string")
    throw new Error(`${slug}: no booking link`);
  if (!video || typeof video === "string")
    throw new Error(`${slug}: no video entry`);
  return { page, booking, video, pageUrl: SITE_ORIGIN + entry.address };
}
