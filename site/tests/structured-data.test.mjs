import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  breadcrumbList,
  faqPage,
  htmlToText,
  pageGraph,
  serializeJsonLd,
  videoObject,
} from "../lib/structured-data.ts";

const ORIGIN = "https://practical-ai-leadership.com";
const pages = JSON.parse(
  readFileSync(new URL("../content/pages.json", import.meta.url), "utf8"),
).pages;

const FAQ_ITEMS = [
  {
    q: "Will the messages still sound like AI?",
    aHtml:
      'No. See <a href="/about/">the approach</a> for <strong>each</strong> recruiter &amp; their <em>voice</em>.',
  },
  { q: "What if a candidate has changed jobs?", aHtml: "We check first." },
  { q: "Can agencies use this?", aHtml: "Yes, 5 &lt; 10 &#8212; &#x2713;." },
];
const FILM = {
  film: "candidate-outreach",
  file: "/videos/candidate-outreach/film.mp4",
  poster: "/videos/candidate-outreach/poster.jpg",
  uploadDate: "2026-12-06",
};
const data = (extra = {}) => ({
  origin: ORIGIN,
  pages,
  faq: { "candidate-outreach": FAQ_ITEMS, home: FAQ_ITEMS },
  videos: {},
  descriptions: { "candidate-outreach": "Outreach that sounds like you." },
  ...extra,
});
const types = (graph) => graph.map((entry) => entry["@type"]);

test("htmlToText strips tags, decodes entities and collapses spaces", () => {
  assert.equal(
    htmlToText(FAQ_ITEMS[0].aHtml),
    "No. See the approach for each recruiter & their voice.",
  );
  assert.equal(htmlToText(FAQ_ITEMS[2].aHtml), "Yes, 5 < 10 — ✓.");
  assert.equal(htmlToText("  a \n  b  "), "a b");
});

test("faqPage keeps order and uses plain text for question and answer", () => {
  const faq = faqPage("candidate-outreach", FAQ_ITEMS, data());
  assert.equal(faq["@type"], "FAQPage");
  assert.equal(faq.mainEntity.length, 3);
  assert.equal(faq.mainEntity[0].name, FAQ_ITEMS[0].q);
  assert.equal(
    faq.mainEntity[0].acceptedAnswer.text,
    "No. See the approach for each recruiter & their voice.",
  );
  assert.ok(!JSON.stringify(faq).includes("<a "));
  assert.equal(faqPage("candidate-outreach", [], data()), null);
});

test("home has no breadcrumb", () => {
  assert.equal(breadcrumbList("home", data()), null);
});

test("challenge breadcrumb: Home, linked list page, current page, positions 1..3", () => {
  const list = breadcrumbList("candidate-outreach", data());
  assert.equal(list["@type"], "BreadcrumbList");
  assert.deepEqual(
    list.itemListElement.map((item) => [item.position, item.name, item.item]),
    [
      [1, "Home", `${ORIGIN}/`],
      [2, "Recruitment challenges", `${ORIGIN}/challenges/`],
      [3, "Candidate outreach", `${ORIGIN}/challenges/candidate-outreach/`],
    ],
  );
});

test("every page's breadcrumb equals Home plus its labels, with absolute URLs", () => {
  assert.equal(pages.length, 16);
  for (const page of pages) {
    const list = breadcrumbList(page.id, data());
    if (page.breadcrumb.length === 0) continue;
    assert.deepEqual(
      list.itemListElement.map((item) => item.name),
      ["Home", ...page.breadcrumb],
      page.id,
    );
    for (const item of list.itemListElement)
      assert.match(item.item, /^https:\/\/practical-ai-leadership\.com\//);
  }
});

test("pageGraph for the home page: website, organization with founder, FAQ", () => {
  const graph = pageGraph("home", data());
  assert.deepEqual(types(graph), ["WebSite", "ProfessionalService", "FAQPage"]);
  assert.equal(graph[1]["@id"], `${ORIGIN}/#organization`);
  assert.equal(graph[1].founder["@id"], `${ORIGIN}/about/#viktor-malyi`);
  assert.equal(graph[0].publisher["@id"], graph[1]["@id"]);
});

test("pageGraph for about: person linked to the organization, breadcrumb", () => {
  const graph = pageGraph("about", data());
  assert.deepEqual(types(graph), [
    "Person",
    "ProfessionalService",
    "BreadcrumbList",
  ]);
  assert.equal(graph[0]["@id"], `${ORIGIN}/about/#viktor-malyi`);
  assert.equal(graph[0].name, "Viktor Malyi");
  assert.equal(graph[0].worksFor["@id"], graph[1]["@id"]);
});

test("pageGraph for imprint, privacy and the list page: breadcrumb only", () => {
  for (const id of ["challenges", "imprint", "privacy"])
    assert.deepEqual(types(pageGraph(id, data())), ["BreadcrumbList"], id);
});

test("pageGraph for a challenge page: breadcrumb and FAQ; film only when present", () => {
  assert.deepEqual(types(pageGraph("candidate-outreach", data())), [
    "BreadcrumbList",
    "FAQPage",
  ]);
  const withFilm = pageGraph(
    "candidate-outreach",
    data({ videos: { "candidate-outreach": FILM } }),
  );
  assert.deepEqual(types(withFilm), [
    "BreadcrumbList",
    "FAQPage",
    "VideoObject",
  ]);
  assert.equal(withFilm[2].contentUrl, `${ORIGIN}${FILM.file}`);
  assert.deepEqual(withFilm[2].thumbnailUrl, [`${ORIGIN}${FILM.poster}`]);
  assert.equal(withFilm[2].description, "Outreach that sounds like you.");
});

test("a challenge page without FAQ items or film gets the breadcrumb only", () => {
  assert.deepEqual(types(pageGraph("candidate-outreach", data({ faq: {} }))), [
    "BreadcrumbList",
  ]);
  assert.deepEqual(
    types(
      pageGraph(
        "candidate-outreach",
        data({ faq: { "candidate-outreach": [] } }),
      ),
    ),
    ["BreadcrumbList"],
  );
});

test("a film without uploadDate gives no VideoObject", () => {
  const { uploadDate, ...rest } = FILM;
  assert.equal(uploadDate, "2026-12-06");
  assert.equal(videoObject("candidate-outreach", rest, data()), null);
});

test("an unknown page id throws", () => {
  assert.throws(() => pageGraph("nope", data()), /no page with id/);
});

test("serializeJsonLd escapes < so text cannot close the script tag", () => {
  const text = serializeJsonLd({ a: "</script><b>" });
  assert.ok(!text.includes("<"));
  assert.deepEqual(JSON.parse(text), { a: "</script><b>" });
});
