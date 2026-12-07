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

// Decided on the English address, so the German copy of a page (same id) counts the same.
const isChallenge = (page) => {
  const en = pages.find((entry) => entry.id === page.id).address;
  return en.startsWith("/challenges/") && en !== "/challenges/";
};
const htmlPath = (page) =>
  page.address === "/"
    ? join(out, "index.html")
    : join(out, page.address, "index.html");

test("built pages in both languages: FAQPage on home and the 11 challenge pages, BreadcrumbList on all but home, both equal the visible text", () => {
  assert.equal(pages.length, 16);
  let faqPages = 0;
  let crumbPages = 0;
  const german = pages.map((page) => ({ ...page, address: page.addressDe }));
  for (const page of [...pages, ...german]) {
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
  assert.equal(faqPages, 24);
  assert.equal(crumbPages, 30);
});
