// Build-time loaders for the challenge pages (content/challenges/<id>.json and the maps next to it; German copy in
// content/de/, P1-WP-12). The file name is the English address slug in both languages.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ChallengePage, Shared } from "../content/types";
import { SITE_ORIGIN } from "../components/labels";
import { filmFor, type FilmRef } from "./films";
import { readContentJson } from "./content";
import { PAGES, type Locale } from "./locales";

const content = join(process.cwd(), "content");

export interface Booking {
  area: string;
  url: string;
  pageId: string;
}

export const shared = readContentJson<Shared>("en", "shared.json");
export const sharedFor = (locale: Locale): Shared =>
  locale === "en" ? shared : readContentJson<Shared>(locale, "shared.json");
export const bookingLinks = JSON.parse(
  readFileSync(join(content, "booking-links.json"), "utf8"),
) as Record<string, Booking | string>;

export function challengeSlugs(): string[] {
  return readdirSync(join(content, "challenges"))
    .filter((name) => name.endsWith(".json"))
    .map((name) => name.replace(/\.json$/, ""))
    .sort();
}

// The English slug of a German challenge address segment, and back.
export function slugForGerman(segment: string): string {
  const page = PAGES.find(
    (entry) =>
      entry.addressDe === `/de/recruiting-herausforderungen/${segment}/`,
  );
  if (!page) throw new Error(`no German challenge page "${segment}"`);
  return page.address.split("/").filter(Boolean).pop() as string;
}

export function germanSegment(slug: string): string {
  const page = PAGES.find((entry) => entry.address === `/challenges/${slug}/`);
  if (!page) throw new Error(`no challenge page "${slug}"`);
  return page.addressDe.split("/").filter(Boolean).pop() as string;
}

export function loadChallenge(
  slug: string,
  locale: Locale = "en",
): {
  page: ChallengePage;
  booking: Booking;
  video: FilmRef;
  pageUrl: string;
  pageId: string;
} {
  const page = readContentJson<ChallengePage>(
    locale,
    "challenges",
    `${slug}.json`,
  );
  const address = `/challenges/${slug}/`;
  const entry = PAGES.find((item) => item.address === address);
  if (!entry || page.finalAddress !== address) {
    throw new Error(`${slug}: address not in content/pages.json`);
  }
  const booking = bookingLinks[slug];
  const video = filmFor(slug, locale);
  if (!booking || typeof booking === "string")
    throw new Error(`${slug}: no booking link`);
  const own = locale === "de" ? entry.addressDe : entry.address;
  return { page, booking, video, pageUrl: SITE_ORIGIN + own, pageId: entry.id };
}
