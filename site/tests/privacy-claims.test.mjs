// The public privacy pages and the site constants they describe change together.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { checkClaims, pageText } from "../scripts/check-privacy-claims.mjs";

const REAL_CLAIMS = fileURLToPath(
  new URL("../legal/privacy-claims.json", import.meta.url),
);

test(
  "the real claims file holds",
  {
    skip: existsSync(REAL_CLAIMS)
      ? false
      : "site/legal/privacy-claims.json does not exist yet",
  },
  () => {
    assert.deepEqual(checkClaims(), []);
  },
);

// A fake site in a temp dir: one source, one JSON settings file, one page fragment.
function fakeSite(entryChanges = {}) {
  const root = mkdtempSync(join(tmpdir(), "privacy-claims-"));
  mkdirSync(join(root, "content"));
  writeFileSync(join(root, "constants.ts"), "const LIFETIME = 604_800;\n");
  writeFileSync(join(root, "release.json"), '{"cookies":{"mode":"memory"}}');
  writeFileSync(
    join(root, "content/privacy.html"),
    "<p>Contact details are kept for 7\n  days, then deleted.</p><script>var hidden = 1;</script>",
  );
  const entry = {
    id: "lifetime",
    claim: "Contact details are kept for 7 days",
    source: "constants.ts",
    pattern: "const LIFETIME = ([0-9_]+);",
    occurrences: 1,
    value: "604_800",
    pages: ["content/privacy.html"],
    requires: ["kept for 7 days"],
    forbids: ["verified business customer"],
    ...entryChanges,
  };
  const claimsPath = join(root, "claims.json");
  writeFileSync(claimsPath, JSON.stringify({ claims: [entry] }));
  return { root, claimsPath };
}

const run = (entryChanges) => {
  const { root, claimsPath } = fakeSite(entryChanges);
  return checkClaims(claimsPath, { root });
};

test("a holding entry has no errors", () => {
  assert.deepEqual(run({}), []);
});

test("a changed constant fails", () => {
  assert.match(run({ value: "86_400" }).join("\n"), /written against "86_400"/);
});

test("wrong occurrences fail", () => {
  assert.match(run({ occurrences: 2 }).join("\n"), /found 1 times, expected 2/);
});

test("a missing pattern fails", () => {
  assert.match(
    run({ pattern: "const OTHER = (\\d+);" }).join("\n"),
    /found 0 times/,
  );
});

test("jsonPath holds when the value matches", () => {
  assert.deepEqual(
    run({
      source: "release.json",
      jsonPath: "cookies.mode",
      value: "memory",
      pattern: undefined,
      occurrences: undefined,
    }),
    [],
  );
});

test("jsonPath fails when the value drifts", () => {
  const errors = run({
    source: "release.json",
    jsonPath: "cookies.mode",
    value: "persistent",
  });
  assert.match(errors.join("\n"), /cookies\.mode is "memory"/);
});

test("jsonPath fails when the path is absent", () => {
  assert.match(
    run({ source: "release.json", jsonPath: "cookies.gone", value: "x" }).join(
      "\n",
    ),
    /no value at cookies\.gone/,
  );
});

test("a lost required phrase fails", () => {
  assert.match(
    run({ requires: ["kept for 30 days"] }).join("\n"),
    /missing required phrase/,
  );
});

test("a forbidden phrase present fails", () => {
  assert.match(
    run({ forbids: ["then deleted"] }).join("\n"),
    /has forbidden phrase/,
  );
});

test("script content is not page text", () => {
  assert.deepEqual(run({ forbids: ["var hidden"] }), []);
});

test("a missing source file fails clearly", () => {
  assert.match(
    run({ source: "nope.ts" }).join("\n"),
    /nope\.ts: source file is missing/,
  );
});

test("a missing page file fails clearly", () => {
  assert.match(
    run({ pages: ["content/nope.html"] }).join("\n"),
    /content\/nope\.html: page file is missing/,
  );
});

test("pageText strips tags and decodes entities", () => {
  assert.equal(pageText("<p>§&nbsp;5&nbsp;DDG</p>"), "§ 5 ddg");
  assert.equal(
    pageText(
      "<style>p{color:red}</style><p>Tom &amp; Jerry &lt;3 &quot;x&quot; &#39;y&#39; &#8211; &#x2014; it&rsquo;s &ndash; &sect;</p>",
    ),
    "tom & jerry <3 \"x\" 'y' – — it’s – §",
  );
  assert.equal(
    pageText("<p>one</p><p>two</p>kept <b>7 days</b>"),
    "one two kept 7 days",
  );
});
