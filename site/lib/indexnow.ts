// IndexNow: after a production release, tell Bing and the other IndexNow
// engines which pages changed. The key file sits at
// https://practical-ai-leadership.com/<key>.txt (public/).
export const INDEXNOW_KEY = "e7979171cbd747e0ccc3f616f9c081a4";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

const ORIGIN = "https://practical-ai-leadership.com";

export function sitemapUrls(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

// The request body: only pages of this site that are in the sitemap, each
// once. No paths means every sitemap page.
export function indexNowBody(xml: string, paths: string[] = []) {
  const listed = sitemapUrls(xml);
  const wanted = paths.map((path) => new URL(path, ORIGIN).href);
  const missing = wanted.filter((url) => !listed.includes(url));
  if (missing.length)
    throw new Error(`not in the sitemap: ${missing.join(", ")}`);
  const urlList = [...new Set(wanted.length ? wanted : listed)];
  if (urlList.length === 0 || urlList.length > 10000)
    throw new Error(`IndexNow takes 1 to 10,000 URLs, got ${urlList.length}`);
  return {
    host: "practical-ai-leadership.com",
    key: INDEXNOW_KEY,
    keyLocation: `${ORIGIN}/${INDEXNOW_KEY}.txt`,
    urlList,
  };
}
