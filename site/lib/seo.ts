import type { Metadata } from "next";
import seoData from "@/content/seo.json";
import { readContentJson } from "@/lib/content";
import {
  OG_LOCALE,
  addressOf,
  alternatesFor,
  pageById,
  type Locale,
} from "@/lib/locales";

export const ORIGIN = "https://practical-ai-leadership.com";
const SITE_NAME = "Practical AI Leadership";

type SeoEntry = { title: string; description: string; source: string };
type SeoFile = { pages: Record<string, SeoEntry> };
const seoByLocale: Record<Locale, Record<string, SeoEntry>> = {
  en: seoData.pages,
  de: readContentJson<SeoFile>("de", "seo.json").pages,
};

// The social card of a page: /og/<id>.png, German /og/de/<id>.png (P1-WP-12).
export function ogImage(id: string, locale: Locale): string {
  return locale === "de" ? `/og/de/${id}.png` : `/og/${id}.png`;
}

// Metadata for one page in one language, by its id in content/pages.json. The title is the
// approved title alone, with no brand suffix (founder decision, 2026-12-06).
// The canonical address, the hreflang alternates (lib/locales.ts), the Open Graph card and the
// X card all derive from the page's own entry, so a shared link never shows another page.
export function pageMetadata(id: string, locale: Locale = "en"): Metadata {
  pageById(id);
  const entry = seoByLocale[locale][id];
  if (!entry) throw new Error(`no SEO entry for page id "${id}" (${locale})`);
  const { title, description } = entry;
  const address = addressOf(id, locale);
  const image = ogImage(id, locale);
  return {
    title: { absolute: title },
    description,
    alternates: {
      ...alternatesFor(id, locale),
      // The Markdown twin that scripts/markdown-twins.mjs writes at build time.
      types: { "text/markdown": `${ORIGIN}${address}index.md` },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      url: `${ORIGIN}${address}`,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
