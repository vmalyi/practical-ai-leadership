// The sitemap's <lastmod> dates (P1-WP-18): pages.json holds one date per page and language, and the built
// site/out/sitemap.xml carries exactly those dates. Needs `just build` first, like the other tests that read site/out.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const ORIGIN = "https://practical-ai-leadership.com";
const FIRST_DAY = "2026-12-06";
const read = (relative) =>
  readFileSync(new URL(relative, import.meta.url), "utf8");
const pages = JSON.parse(read("../content/pages.json")).pages;

function realDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

test("every page has a real lastModified and lastModifiedDe date in range", () => {
  const today = new Date().toISOString().slice(0, 10);
  assert.equal(pages.length, 16);
  for (const page of pages)
    for (const key of ["lastModified", "lastModifiedDe"]) {
      const value = page[key];
      assert.ok(realDate(value), `${page.id} ${key} is "${value}"`);
      assert.ok(value <= today, `${page.id} ${key} ${value} is after today`);
      assert.ok(
        value >= FIRST_DAY,
        `${page.id} ${key} ${value} is before ${FIRST_DAY}`,
      );
    }
});

test("the built sitemap has one <lastmod> per URL, equal to the page's date for that language", () => {
  const xml = read("../out/sitemap.xml");
  const blocks = xml.match(/<url>[\s\S]*?<\/url>/g) ?? [];
  assert.equal(blocks.length, 32);
  const expected = new Map();
  for (const page of pages) {
    expected.set(`${ORIGIN}${page.address}`, page.lastModified);
    expected.set(`${ORIGIN}${page.addressDe}`, page.lastModifiedDe);
  }
  const seen = new Set();
  for (const block of blocks) {
    const loc = block.match(/<loc>([^<]*)<\/loc>/)?.[1];
    assert.ok(expected.has(loc), `unknown <loc> ${loc}`);
    seen.add(loc);
    const lastmods = [...block.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)];
    assert.equal(lastmods.length, 1, `${loc} has ${lastmods.length} <lastmod>`);
    assert.equal(lastmods[0][1], expected.get(loc), loc);
  }
  assert.equal(seen.size, 32);
});
