import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import pagesData from "@/content/pages.json";
import seoData from "@/content/seo.json";
import { ORIGIN } from "@/lib/seo";
import {
  pageGraph,
  type FaqItem,
  type JsonLd,
  type SiteData,
  type VideoEntry,
} from "@/lib/structured-data";

// Loads the content files at build time (next build runs in site/). A missing
// file means no FAQ or no film for that page, never an error.
const siteRoot = process.cwd();

function readJson(relative: string): unknown {
  const path = join(siteRoot, relative);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : undefined;
}

function faqOf(file: string): FaqItem[] | undefined {
  const json = readJson(file) as { faq?: { items?: FaqItem[] } } | undefined;
  const items = json?.faq?.items;
  return Array.isArray(items) && items.length > 0 ? items : undefined;
}

export function loadSiteData(): SiteData {
  const pages = pagesData.pages;
  const faq: SiteData["faq"] = { home: faqOf("content/home.json") };
  for (const page of pages) {
    if (
      page.address.startsWith("/challenges/") &&
      page.address !== "/challenges/"
    )
      faq[page.id] = faqOf(`content/challenges/${page.id}.json`);
  }
  const raw = (readJson("content/video-map.json") ?? {}) as {
    pages?: Record<string, VideoEntry | undefined>;
  } & Record<string, VideoEntry | undefined>;
  // Accept both { id: entry } and { pages: { id: entry } }.
  const map = (raw.pages ?? raw) as Record<string, VideoEntry | undefined>;
  const videos: SiteData["videos"] = {};
  for (const [id, entry] of Object.entries(map)) {
    if (!entry?.file) continue;
    if (existsSync(join(siteRoot, "public", entry.file))) videos[id] = entry;
  }
  const descriptions: SiteData["descriptions"] = {};
  for (const [id, entry] of Object.entries(seoData.pages))
    descriptions[id] = entry.description;
  return { origin: ORIGIN, pages, faq, videos, descriptions };
}

export function sitePageGraph(id: string): JsonLd[] {
  return pageGraph(id, loadSiteData());
}
