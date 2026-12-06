import type { MetadataRoute } from "next";
import pagesData from "@/content/pages.json";
import { ORIGIN } from "@/lib/seo";
export const dynamic = "force-static";

// Exactly the addresses in content/pages.json, as absolute URLs.
export default function sitemap(): MetadataRoute.Sitemap {
  return pagesData.pages.map((page) => ({ url: `${ORIGIN}${page.address}` }));
}
