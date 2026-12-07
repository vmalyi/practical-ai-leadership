// Every German page must render the same blocks as its English page (P1-WP-12). It reads the built pages in out/
// (run the build first) and compares each English page with its German page:
//   - the German page has no element left empty that the English page fills (an empty card text, an empty role);
//   - every class is used as often on the German page as on the English page (a missing card or block shows here).
// Approved differences are listed in ALLOWED with their reason. The German home LinkedIn cards once rendered a name
// with an empty role and text: the empty-element rule catches that.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../out", import.meta.url));
const { pages } = JSON.parse(
  readFileSync(new URL("../content/pages.json", import.meta.url), "utf8"),
);

// Class-count differences the approved German copy makes, by page id: class -> [English count, German count].
const ALLOWED = {
  // The approved German screening page shows 5 of the 9 English pain posts.
  "application-screening": {
    post: [9, 5],
    "li-head": [9, 5],
    "li-in": [9, 5],
    "li-foot": [9, 5],
    av: [9, 5],
    ptext: [9, 5],
  },
  // The approved German hero splits one long English lead sentence into two paragraphs.
  "ats-integration-in-house": { lead: [5, 6] },
  "team-ai-workflows": { lead: [4, 5] },
  "win-clients-agencies": { lead: [6, 7] },
};

const visibleBody = (html) =>
  html
    .replace(/<head[\s\S]*?<\/head>/, "")
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<style[\s\S]*?<\/style>/g, "");

function emptyElements(html) {
  const counts = new Map();
  const re =
    /<(p|span|small|div|li|h[1-6]|strong|b|em|a|figcaption)((?:\s[^>]*)?)>\s*<\/\1>/g;
  for (const m of html.matchAll(re)) {
    const key = `<${m[1]} class="${/class="([^"]*)"/.exec(m[2])?.[1] ?? ""}">`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function classCounts(html) {
  const counts = new Map();
  for (const m of html.matchAll(/class="([^"]*)"/g))
    for (const c of m[1].split(/\s+/).filter(Boolean))
      counts.set(c, (counts.get(c) ?? 0) + 1);
  return counts;
}

const read = (address) =>
  visibleBody(readFileSync(`${OUT}${address}index.html`, "utf8"));

test("every page has a German version to compare", () => {
  assert.equal(pages.length, 16);
  for (const page of pages)
    assert.ok(page.addressDe, `${page.id} has no German address`);
});

for (const page of pages) {
  test(`German ${page.addressDe} renders the blocks of ${page.address}`, () => {
    const en = read(page.address);
    const de = read(page.addressDe);
    const problems = [];
    const enEmpty = emptyElements(en);
    for (const [key, n] of emptyElements(de))
      if (n > (enEmpty.get(key) ?? 0))
        problems.push(
          `${n - (enEmpty.get(key) ?? 0)} more empty ${key} than English`,
        );
    const enClasses = classCounts(en);
    const deClasses = classCounts(de);
    const allowed = ALLOWED[page.id] ?? {};
    for (const c of new Set([...enClasses.keys(), ...deClasses.keys()])) {
      const a = enClasses.get(c) ?? 0;
      const b = deClasses.get(c) ?? 0;
      if (a === b) continue;
      const ok = allowed[c];
      if (ok && ok[0] === a && ok[1] === b) continue;
      problems.push(`class "${c}": English ${a}, German ${b}`);
    }
    assert.deepEqual(problems, [], problems.join("\n"));
  });
}
