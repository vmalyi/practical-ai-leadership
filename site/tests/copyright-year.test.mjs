import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import "./helpers/ts-alias.mjs";

// P1-WP-17: the copyright year follows the current year. No year is written here as a fixed value: the built pages
// must carry the build year, whatever year the build runs in.

const year = await import("../lib/copyright-year.ts");
const out =
  process.env.SITE_OUT_DIR ?? fileURLToPath(new URL("../out", import.meta.url));
const { pages } = JSON.parse(
  readFileSync(new URL("../content/pages.json", import.meta.url), "utf8"),
);
const BUILD_YEAR = new Date().getFullYear();
const SPAN = /© <span data-copyright-year="">(\d{4})<\/span>/g;

const built = (address) =>
  readFileSync(join(out, address, "index.html"), "utf8");

test("the browser shows the later of the build year and the visitor's year", () => {
  assert.equal(year.displayYear(2026, new Date(2031, 5, 1)), 2031);
  assert.equal(year.displayYear(2026, new Date(2026, 0, 1)), 2026);
  assert.equal(year.displayYear(2026, new Date(2001, 0, 1)), 2026);
});

test("the legal text keeps its words; only the year after © becomes the year span", () => {
  const html = "<p>© 1999 Viktor Malyi. All rights reserved.</p>";
  assert.equal(
    year.markCopyrightYear(html, 2040, true),
    '<p>© <span data-copyright-year="">2040</span> Viktor Malyi. All rights reserved.</p>',
  );
  assert.equal(
    year.markCopyrightYear("<p>&copy; 1999 X</p>", 2040, false),
    "<p>&copy; 1999 X</p>",
    "an entity is left alone; the content files use the © character",
  );
  assert.throws(() => year.markCopyrightYear("<p>no year</p>", 2040, true));
  assert.equal(
    year.markCopyrightYear("<p>no year</p>", 2040, false),
    "<p>no year</p>",
  );
});

test("every built page (English and German) has the build year in a year span, and no other copyright year", () => {
  const addresses = pages.flatMap((page) => [page.address, page.addressDe]);
  assert.equal(addresses.length, 32);
  for (const address of addresses) {
    const html = built(address);
    const years = [...html.matchAll(SPAN)].map((match) => Number(match[1]));
    const imprint = address === "/imprint/" || address === "/de/impressum/";
    assert.equal(years.length, imprint ? 2 : 1, `${address}: year spans`);
    for (const value of years) assert.equal(value, BUILD_YEAR, address);
    assert.doesNotMatch(
      html.replace(SPAN, ""),
      /©\s*\d{4}/,
      `${address}: a copyright year outside the year span`,
    );
  }
});
