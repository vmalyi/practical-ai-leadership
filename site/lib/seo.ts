import type { Metadata } from "next";
import pagesData from "@/content/pages.json";
import seoData from "@/content/seo.json";

export const ORIGIN = "https://practical-ai-leadership.com";
const SITE_NAME = "Practical AI Leadership";

type SeoEntry = { title: string; description: string; source: string };
const seo: Record<string, SeoEntry> = seoData.pages;

// Metadata for one page, by its id in content/pages.json. The title is the
// approved title alone, with no brand suffix (founder decision, 2026-12-06).
// The canonical address, the Open Graph card and the X card all derive from
// the page's own entry, so a shared link never shows another page.
export function pageMetadata(id: string): Metadata {
  const page = pagesData.pages.find((entry) => entry.id === id);
  const entry = seo[id];
  if (!page || !entry) throw new Error(`no SEO entry for page id "${id}"`);
  const { title, description } = entry;
  const image = `/og/${id}.png`;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: page.address,
      // The Markdown twin that scripts/markdown-twins.mjs writes at build time.
      types: { "text/markdown": `${ORIGIN}${page.address}index.md` },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: `${ORIGIN}${page.address}`,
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
