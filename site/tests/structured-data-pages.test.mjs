import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { checkPage, parseLdObjects } from "./support/ld-html.mjs";

// SITE_OUT_DIR lets a check run against another build folder.
const out =
  process.env.SITE_OUT_DIR ?? fileURLToPath(new URL("../out", import.meta.url));
const pages = JSON.parse(
  readFileSync(new URL("../content/pages.json", import.meta.url), "utf8"),
).pages;

const isChallenge = (page) =>
  page.address.startsWith("/challenges/") && page.address !== "/challenges/";
const htmlPath = (page) =>
  page.address === "/"
    ? join(out, "index.html")
    : join(out, page.address, "index.html");

// enable when P1-WP-06 pages render PageJsonLd
test.skip("built pages: FAQPage on home and the 11 challenge pages, BreadcrumbList on all but home, both equal the visible text", () => {
  assert.equal(pages.length, 16);
  let faqPages = 0;
  let crumbPages = 0;
  for (const page of pages) {
    assert.ok(existsSync(htmlPath(page)), `missing ${htmlPath(page)}`);
    const html = readFileSync(htmlPath(page), "utf8");
    const expectFaq = page.id === "home" || isChallenge(page);
    const expectBreadcrumb = page.breadcrumb.length > 0;
    assert.deepEqual(
      checkPage(html, { expectFaq, expectBreadcrumb }),
      [],
      page.id,
    );
    const objects = parseLdObjects(html);
    if (objects.some((o) => o["@type"] === "FAQPage")) faqPages += 1;
    if (objects.some((o) => o["@type"] === "BreadcrumbList")) crumbPages += 1;
  }
  assert.equal(faqPages, 12);
  assert.equal(crumbPages, 15);
});
