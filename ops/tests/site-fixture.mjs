// Test fixture: a local static server that serves the 16 pages of the real site content in English and German (32), built the way the site builds
// them (same structured-data builders), so the command verifier can run against it. No network beyond 127.0.0.1.
import { execFile } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { promisify } from "node:util";
import { OPS } from "./helpers.mjs";

export const run = promisify(execFile);
const SITE = join(OPS, "../site");
const { faqPage, breadcrumbList } = await import(join(SITE, "lib/structured-data.ts"));
export const readSite = (path) => readFileSync(join(SITE, path), "utf8");
const { withGermanPages } = await import(join(OPS, "scripts/verify_environment.mjs"));
export const pages = withGermanPages(JSON.parse(readSite("content/pages.json")).pages);
export const homeH1 = JSON.parse(readSite("content/home.json")).hero.h1;
export const indexNowKey = readdirSync(join(SITE, "public")).find((name) => /^[0-9a-f]{32}\.txt$/.test(name)).replace(".txt", "");
const redirects = readSite("public/_redirects").trim().split("\n").map((line) => line.split(/\s+/));
const ORIGIN = "https://practical-ai-leadership.com";
const dataFor = (locale) => ({ origin: ORIGIN, pages: pages.filter((page) => page.locale === locale), faq: {}, locale });
const script = (object) => `<script type="application/ld+json">${JSON.stringify(object).replace(/</g, "\\u003c")}</script>`;
const hasFaq = (page) => page.id === "home" || (page.enAddress.startsWith("/challenges/") && page.enAddress !== "/challenges/");

export function pageHtml(page) {
  const data = dataFor(page.locale);
  const faq = hasFaq(page) ? [{ q: `Question for ${page.id}?`, aHtml: "An <strong>answer</strong> &amp; more." }] : [];
  const crumb = breadcrumbList(page.id, data);
  const trail = crumb ? crumb.itemListElement.map((item) => `<li>${item.name}</li>`).join("") : "";
  return `<!doctype html><html><head><title>${page.id}</title>
<link rel="canonical" href="${ORIGIN}${page.address}"></head><body>
${crumb ? `<nav aria-label="Breadcrumb"><ol>${trail}</ol></nav>` : ""}
<h1>${page.id === "home" ? homeH1 : `Page ${page.id}`}</h1><a href="#main">skip</a>
${faq.map((item) => `<details><summary>${item.q}</summary><p>${item.aHtml}</p></details>`).join("")}
${crumb ? script(crumb) : ""}${faq.length ? script(faqPage(page.id, faq, data)) : ""}
</body></html>`;
}

// options.mutate(path, response) may change {status, headers, body} of any answer. options.environment: staging adds noindex; robots.txt is the same file on both (it allows crawling and names the sitemap).
export async function startSite({ environment = "staging", mutate = () => {} } = {}) {
  const seen = [];
  const answers = new Map();
  for (const page of pages) answers.set(page.address, { status: 200, type: "text/html; charset=utf-8", body: pageHtml(page) });
  answers.set("/sitemap.xml", { status: 200, type: "application/xml", body: `<urlset>${pages.map((p) => `<url><loc>${ORIGIN}${p.address}</loc></url>`).join("")}</urlset>` });
  answers.set("/robots.txt", {
    status: 200,
    type: "text/plain",
    body: `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`,
  });
  answers.set("/llms.txt", { status: 200, type: "text/plain", body: "# Practical AI Leadership\n" });
  answers.set(`/${indexNowKey}.txt`, { status: 200, type: "text/plain", body: indexNowKey });
  const server = createServer((request, response) => {
    seen.push(request.headers);
    const path = new URL(request.url, "http://x").pathname;
    const rule = redirects.find(([from]) => from === path);
    let answer = rule
      ? { status: 301, type: "text/plain", headers: { location: rule[1] }, body: "" }
      : (answers.get(path) ?? { status: 404, type: "text/html", body: "not found" });
    answer = { headers: {}, ...answer };
    answer = mutate(path, answer) ?? answer;
    response.writeHead(answer.status, {
      "content-type": answer.type,
      server: "cloudflare",
      "cf-ray": "9a1b2c3d-FRA",
      ...(environment === "staging" ? { "x-robots-tag": "noindex, nofollow" } : {}),
      ...answer.headers,
    });
    response.end(answer.body);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, seen, close: () => new Promise((resolve) => server.close(resolve)) };
}
