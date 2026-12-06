import assert from "node:assert/strict";
import test from "node:test";
import { faqPage, breadcrumbList } from "../lib/structured-data.ts";
import { readFileSync } from "node:fs";
import {
  checkPage,
  extractVisibleBreadcrumb,
  extractVisibleFaq,
} from "./support/ld-html.mjs";

const pages = JSON.parse(
  readFileSync(new URL("../content/pages.json", import.meta.url), "utf8"),
).pages;
const ORIGIN = "https://practical-ai-leadership.com";
const items = [
  {
    q: "Will it work?",
    aHtml: 'Yes, see <a href="/about/">about</a> &amp; <strong>more</strong>.',
  },
  { q: "What if not?", aHtml: "Then we stop." },
];
const data = { origin: ORIGIN, pages, faq: {}, videos: {}, descriptions: {} };
const script = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
const fixturePage = (faqItems = items) => `<!doctype html><html><body><main>
<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/challenges/">Recruitment challenges</a></li><li aria-current="page">Candidate outreach</li></ol></nav>
${faqItems
  .map((i) => `<details><summary>${i.q}</summary><p>${i.aHtml}</p></details>`)
  .join("\n")}
${script(breadcrumbList("candidate-outreach", data))}
${script(faqPage("candidate-outreach", items, data))}
</main></body></html>`;

test("the HTML extractors read the fixture's visible FAQ and breadcrumb", () => {
  const html = fixturePage();
  assert.deepEqual(extractVisibleFaq(html), [
    { q: "Will it work?", a: "Yes, see about & more." },
    { q: "What if not?", a: "Then we stop." },
  ]);
  assert.deepEqual(extractVisibleBreadcrumb(html), [
    "Home",
    "Recruitment challenges",
    "Candidate outreach",
  ]);
});

test("checkPage passes a page whose markup matches its visible text", () => {
  assert.deepEqual(
    checkPage(fixturePage(), { expectFaq: true, expectBreadcrumb: true }),
    [],
  );
});

test("checkPage reports changed answer text, a missing FAQ and a wrong count", () => {
  const changed = fixturePage([
    items[0],
    { q: "What if not?", aHtml: "Different." },
  ]);
  assert.match(
    checkPage(changed, { expectFaq: true, expectBreadcrumb: true }).join("\n"),
    /FAQ markup differs/,
  );
  assert.match(
    checkPage("<html><body></body></html>", {
      expectFaq: true,
      expectBreadcrumb: true,
    }).join("\n"),
    /expected 1 FAQPage, found 0/,
  );
  assert.match(
    checkPage(fixturePage(), { expectFaq: false, expectBreadcrumb: true }).join(
      "\n",
    ),
    /expected 0 FAQPage, found 1/,
  );
});
