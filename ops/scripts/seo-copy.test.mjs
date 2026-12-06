// Checks that site/content/seo.json carries the approved titles and meta
// descriptions of the SEO pass (P1-WP-09). It lives outside site/ because it
// reads the project docs; site/ code must not reach outside site/.
// Run: node --test ops/scripts/*.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (relative) =>
  readFileSync(new URL(relative, import.meta.url), "utf8");
const seo = JSON.parse(read("../../site/content/seo.json")).pages;

// The approved wording lives in the SEO pass; the doc heading of each page maps
// to a page id.
const HEADING_TO_ID = [
  [/^Home /, "home"],
  [/^Challenges list /, "challenges"],
  [/^About /, "about"],
  [/^01 /, "application-screening"],
  [/^02 .*in-house/, "candidate-ai-fluency-in-house"],
  [/^02 .*agencies/, "proving-ai-fluency-agencies"],
  [/^03 .*in-house/, "ats-integration-in-house"],
  [/^03 .*agencies/, "recruitment-crm-agencies"],
  [/^04 /, "candidate-outreach"],
  [/^05 .*in-house/, "hard-to-fill-roles-in-house"],
  [/^05 .*agencies/, "hard-to-fill-roles-agencies"],
  [/^06 /, "team-ai-workflows"],
  [/^07 /, "win-clients-agencies"],
  [/^08 /, "ai-upskilling-recruiters"],
];

function approvedPairs() {
  const doc = read("../../docs/concept/2026-12-06_seo-pass.md");
  const section = doc.split("## (c) Per page")[1].split("### Site-wide")[0];
  const pairs = {};
  for (const block of section.split(/\n### /).slice(1)) {
    const heading = block.split("\n")[0];
    const title = block.match(/\*\*Title \(\d+\):\*\* `([^`]+)`/);
    const meta = block.match(/\*\*Meta \(\d+\):\*\* `([^`]+)`/);
    if (!title || !meta) continue;
    const match = HEADING_TO_ID.filter(([pattern]) => pattern.test(heading));
    assert.equal(match.length, 1, `heading maps to one id: ${heading}`);
    pairs[match[0][1]] = { title: title[1], description: meta[1] };
  }
  return pairs;
}

test("the SEO pass yields 14 approved title and description pairs", () => {
  assert.equal(Object.keys(approvedPairs()).length, 14);
});

test("seo.json equals the approved wording of the SEO pass for 14 pages", () => {
  const approved = approvedPairs();
  assert.equal(Object.keys(approved).length, 14);
  for (const [id, pair] of Object.entries(approved)) {
    assert.equal(seo[id].title, pair.title, `${id} title`);
    assert.equal(seo[id].description, pair.description, `${id} description`);
    assert.equal(seo[id].source, "seo-pass", `${id} source`);
  }
});
