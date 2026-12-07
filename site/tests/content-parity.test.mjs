// The German copy must have the same shape as the English copy (P1-WP-12): the components read the same keys in both
// languages, so a German key that is missing or renamed renders an empty block without any build error (the German
// home LinkedIn cards once showed only a name, because the posts had `role`/`text` where the carousel reads
// `roleHtml`/`textHtml`). This test compares every English content JSON with its German twin: the same object keys
// at every level, the same array lengths, and the same value types. Text values are free to differ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const content = fileURLToPath(new URL("../content", import.meta.url));
const de = join(content, "de");

function jsonFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory())
      return e.name === "de" ? [] : jsonFiles(join(dir, e.name));
    return e.name.endsWith(".json") ? [join(dir, e.name)] : [];
  });
}

// Approved differences between the languages, by file and path. Each one needs a reason.
const ALLOWED = {
  // The approved German screening page shows 5 of the 9 English pain posts.
  "challenges/ai-application-screening.json": [
    "$.problem.posts: English has 9 items, German 5",
  ],
};

// Keys that hold notes for editors, not page content.
const IGNORED = new Set(["_comment"]);

function shapeDiff(en, other, path, out) {
  const kind = (v) =>
    Array.isArray(v) ? "array" : v === null ? "null" : typeof v;
  if (kind(en) !== kind(other)) {
    out.push(`${path}: English is ${kind(en)}, German is ${kind(other)}`);
    return out;
  }
  if (Array.isArray(en)) {
    if (en.length !== other.length)
      out.push(
        `${path}: English has ${en.length} items, German ${other.length}`,
      );
    for (let i = 0; i < Math.min(en.length, other.length); i++)
      shapeDiff(en[i], other[i], `${path}[${i}]`, out);
  } else if (kind(en) === "object") {
    const a = Object.keys(en).filter((k) => !IGNORED.has(k));
    const b = Object.keys(other).filter((k) => !IGNORED.has(k));
    for (const k of a)
      if (!(k in other)) out.push(`${path}.${k}: missing in German`);
    for (const k of b) if (!(k in en)) out.push(`${path}.${k}: only in German`);
    for (const k of a)
      if (k in other) shapeDiff(en[k], other[k], `${path}.${k}`, out);
  }
  return out;
}

const pairs = jsonFiles(content)
  .map((en) => [en, join(de, relative(content, en))])
  .filter(([, twin]) => existsSync(twin));

test("there are German content twins to compare", () => {
  assert.ok(pairs.length >= 10, `only ${pairs.length} German twins found`);
});

for (const [en, twin] of pairs) {
  test(`German ${relative(content, twin)} has the English shape`, () => {
    const allowed = new Set(ALLOWED[relative(content, en)] ?? []);
    const diff = shapeDiff(
      JSON.parse(readFileSync(en, "utf8")),
      JSON.parse(readFileSync(twin, "utf8")),
      "$",
      [],
    ).filter((d) => !allowed.has(d));
    assert.deepEqual(diff, [], diff.join("\n"));
  });
}
