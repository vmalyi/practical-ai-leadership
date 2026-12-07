import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  PAGES,
  breadcrumbOf,
  fillAgencyTerm,
  type Locale,
} from "@/lib/locales";
import { ORIGIN } from "@/lib/seo";
import {
  pageGraph,
  type FaqItem,
  type JsonLd,
  type SiteData,
} from "@/lib/structured-data";

// Loads the content files at build time (next build runs in site/). A missing
// file means no FAQ for that page, never an error.
const siteRoot = process.cwd();

function readJson(relative: string): unknown {
  const path = join(siteRoot, relative);
  return existsSync(path)
    ? JSON.parse(fillAgencyTerm(readFileSync(path, "utf8")))
    : undefined;
}

function faqOf(file: string): FaqItem[] | undefined {
  const json = readJson(file) as { faq?: { items?: FaqItem[] } } | undefined;
  const items = json?.faq?.items;
  return Array.isArray(items) && items.length > 0 ? items : undefined;
}

// The id in content/pages.json for a page address, e.g. "/challenges/ai-training-for-recruiters/".
export function pageIdForAddress(address: string): string {
  const page = PAGES.find((entry) => entry.address === address);
  if (!page) throw new Error(`no page in content/pages.json at ${address}`);
  return page.id;
}

// One language's view of the site (P1-WP-12): German pages carry their German address and breadcrumb, and the
// FAQ comes from content/de/.
export function loadSiteData(locale: Locale = "en"): SiteData {
  const dir = locale === "de" ? "content/de" : "content";
  const pages = PAGES.map((page) => ({
    id: page.id,
    name: page.name,
    address: locale === "de" ? page.addressDe : page.address,
    breadcrumb: breadcrumbOf(page.id, locale),
  }));
  const faq: SiteData["faq"] = { home: faqOf(`${dir}/home.json`) };
  for (const page of PAGES) {
    if (
      page.address.startsWith("/challenges/") &&
      page.address !== "/challenges/"
    ) {
      // The content file is named after the last address segment, not the
      // pages.json id. Its own `id` field is that same segment; a mismatch
      // (a renamed file or address) stops the build instead of dropping markup.
      const slug = page.address.split("/").filter(Boolean).pop() as string;
      const file = `${dir}/challenges/${slug}.json`;
      const json = readJson(file) as { id?: string } | undefined;
      if (!json || json.id !== slug)
        throw new Error(
          `${file}: missing, or its id is not "${slug}" (pages.json id "${page.id}", address ${page.address})`,
        );
      faq[page.id] = faqOf(file);
    }
  }
  return { origin: ORIGIN, pages, faq, locale };
}

export function sitePageGraph(id: string, locale: Locale = "en"): JsonLd[] {
  return pageGraph(id, loadSiteData(locale));
}
