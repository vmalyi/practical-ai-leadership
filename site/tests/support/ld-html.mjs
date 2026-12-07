// Helpers for checking JSON-LD against the visible text of a built page.
import { htmlToText } from "../../lib/structured-data.ts";

const LD_SCRIPT =
  /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;

// Every JSON-LD object in the page; an @graph is flattened.
export function parseLdObjects(html) {
  const objects = [];
  for (const match of html.matchAll(LD_SCRIPT)) {
    const parsed = JSON.parse(match[1]);
    for (const entry of Array.isArray(parsed) ? parsed : [parsed])
      objects.push(...(entry["@graph"] ?? [entry]));
  }
  return objects;
}

// ADAPT HERE: how the visible FAQ is read from the built HTML.
// Assumed markup (as in the approved wireframes): one <details> per item with
// the question in its <summary> and the answer in the rest of the element.
export function extractVisibleFaq(html) {
  const items = [];
  const pattern =
    /<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g;
  for (const match of html.matchAll(pattern))
    items.push({ q: htmlToText(match[1]), a: htmlToText(match[2]) });
  return items;
}

// ADAPT HERE: the visible breadcrumb, read from the <li> texts of
// nav[aria-label="Breadcrumb"] (as in docs/concept/design/imprint.html; German pages: aria-label="Pfad", P1-WP-12).
export function extractVisibleBreadcrumb(html) {
  const nav = html.match(
    /<nav\b[^>]*aria-label="(?:Breadcrumb|Pfad)"[^>]*>([\s\S]*?)<\/nav>/,
  );
  if (!nav) return null;
  return [...nav[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((li) =>
    htmlToText(li[1]),
  );
}

// Problems found in one page's markup against its visible text (empty = fine).
export function checkPage(html, { expectFaq, expectBreadcrumb }) {
  const problems = [];
  const objects = parseLdObjects(html);
  const faqs = objects.filter((o) => o["@type"] === "FAQPage");
  const crumbs = objects.filter((o) => o["@type"] === "BreadcrumbList");
  if (faqs.length !== (expectFaq ? 1 : 0))
    problems.push(
      `expected ${expectFaq ? 1 : 0} FAQPage, found ${faqs.length}`,
    );
  if (crumbs.length !== (expectBreadcrumb ? 1 : 0))
    problems.push(
      `expected ${expectBreadcrumb ? 1 : 0} BreadcrumbList, found ${crumbs.length}`,
    );
  if (faqs[0]) {
    const marked = faqs[0].mainEntity.map((q) => ({
      q: q.name,
      a: q.acceptedAnswer.text,
    }));
    const visible = extractVisibleFaq(html);
    if (visible.length === 0) problems.push("no visible FAQ found");
    if (JSON.stringify(marked) !== JSON.stringify(visible))
      problems.push(
        `FAQ markup differs from visible text: ${JSON.stringify({ marked, visible })}`,
      );
  }
  if (crumbs[0]) {
    const marked = crumbs[0].itemListElement.map((item) => item.name);
    const visible = extractVisibleBreadcrumb(html);
    if (!visible) problems.push("no visible breadcrumb found");
    else if (JSON.stringify(marked) !== JSON.stringify(visible))
      problems.push(
        `breadcrumb markup differs from visible text: ${JSON.stringify({ marked, visible })}`,
      );
  }
  return problems;
}
