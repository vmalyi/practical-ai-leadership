import type { MetadataRoute } from "next";
import { LOCALES, PAGES, alternatesFor } from "@/lib/locales";
import { ORIGIN } from "@/lib/seo";
export const dynamic = "force-static";

// Every page of content/pages.json in every language, as absolute URLs, each with its hreflang alternates
// (P1-WP-12; the same alternates as the page's own <head>, checked by scripts/verify-languages.mjs).
export default function sitemap(): MetadataRoute.Sitemap {
  return LOCALES.flatMap((locale) =>
    PAGES.map((page) => {
      const { canonical, languages } = alternatesFor(page.id, locale);
      return {
        url: `${ORIGIN}${canonical}`,
        alternates: {
          languages: Object.fromEntries(
            Object.entries(languages).map(([code, path]) => [
              code,
              `${ORIGIN}${path}`,
            ]),
          ),
        },
      };
    }),
  );
}
