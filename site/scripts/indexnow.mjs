// Pings IndexNow for the pages a production release changed.
// Usage: node scripts/indexnow.mjs [path ...]   (no paths: every sitemap page)
// Reads the live sitemap, so run it after the production read-back.
import { INDEXNOW_ENDPOINT, indexNowBody } from "../lib/indexnow.ts";

const sitemap = await fetch("https://practical-ai-leadership.com/sitemap.xml");
if (!sitemap.ok) throw new Error(`sitemap: HTTP ${sitemap.status}`);
const body = indexNowBody(await sitemap.text(), process.argv.slice(2));
const response = await fetch(INDEXNOW_ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});
console.log(
  `IndexNow: HTTP ${response.status} for ${body.urlList.length} URL(s)`,
);
if (response.status !== 200 && response.status !== 202) process.exit(1);
