import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const siteRoot = fileURLToPath(new URL("..", import.meta.url));
const SKIP_DIRS = new Set([
  "node_modules",
  "out",
  ".next",
  "test-results",
  "playwright-report",
  ".git",
]);
const SKIP_FILES = new Set(["package-lock.json"]);
const BINARY = /\.(woff2?|webp|png|jpe?g|ico|mp4|pdf)$/i;
// Built from parts so this file does not match its own scan.
const NAME = ["SE", "NGI"].join("");
const name = ["se", "ngi"].join("");
// Reference-site identifiers: forbidden in every file, matched case-sensitively as written.
const IDENTIFIERS = [
  NAME,
  `${name}_`,
  `${name}:`,
  `${name}-site`,
  `NEXT_PUBLIC_${NAME}`,
];
// The plain word (the product's domain) is approved copy: allowed only in files under content/,
// plus the external-host allow-list of the build check.
const PRODUCT_DOMAIN = `${name}.ai`;
const PRODUCT_DOMAIN_FILES = new Set(["scripts/verify_site.py"]);
// Analytics project key prefix: forbidden everywhere except the one approved file.
const KEY_PREFIX = ["ph", "c_"].join("");
const KEY_FILE = "analytics/posthog-projects.json";

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry) || SKIP_FILES.has(entry)) continue;
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}

const files = [...walk(siteRoot)].filter((path) => !BINARY.test(path));

test("the scan finds the site's source files", () => {
  assert.ok(files.length > 20, `only ${files.length} files found`);
});

test("no file contains a reference-site identifier", () => {
  for (const path of files) {
    const text = readFileSync(path, "utf8");
    for (const word of IDENTIFIERS) {
      assert.ok(
        !text.includes(word),
        `${relative(siteRoot, path)} contains "${word}"`,
      );
    }
  }
});

test("the product domain appears only in files under content/ and the host allow-list", () => {
  for (const path of files) {
    const rel = relative(siteRoot, path);
    if (
      rel.startsWith("content/") ||
      rel.startsWith("public/videos/") ||
      rel.startsWith("public/videos-de/") ||
      PRODUCT_DOMAIN_FILES.has(rel)
    )
      continue;
    const text = readFileSync(path, "utf8").toLowerCase();
    assert.ok(
      !text.includes(PRODUCT_DOMAIN),
      `${rel} contains "${PRODUCT_DOMAIN}"`,
    );
  }
});

test("no file contains an analytics project key prefix, except the approved file", () => {
  for (const path of files) {
    const rel = relative(siteRoot, path);
    if (rel === KEY_FILE) continue;
    const text = readFileSync(path, "utf8");
    assert.ok(!text.includes(KEY_PREFIX), `${rel} contains "${KEY_PREFIX}"`);
  }
});

// Module imports only: static import/export-from, dynamic import(), require(), CSS @import.
// Reading files as test input (new URL, readFileSync) is allowed under tests/ and scripts/.
const IMPORT_PATTERNS = [
  /\b(?:import|export)\b[^;"'`]*?\bfrom\s*["'`]([^"'`]+)["'`]/g,
  /\bimport\s*["'`]([^"'`]+)["'`]/g,
  /\bimport\s*\(\s*["'`]([^"'`]+)["'`]/g,
  /\brequire\s*\(\s*["'`]([^"'`]+)["'`]/g,
];
const CSS_IMPORT = /@import\s+(?:url\(\s*)?["']?([^"')\s;]+)/g;

function importSpecifiers(text, isCss) {
  const patterns = isCss ? [CSS_IMPORT] : IMPORT_PATTERNS;
  return patterns.flatMap((pattern) =>
    [...text.matchAll(pattern)].map((m) => m[1]),
  );
}

// True when a relative specifier climbs above site/ from a file at depth `depth`.
function leavesSite(specifier, depth) {
  const match = specifier.match(/^((?:\.\.\/)+)/);
  return match !== null && match[1].length / 3 > depth;
}

test("the import matcher catches outside imports and ignores test input reads", () => {
  const bad = 'import x from "../../../x";';
  assert.deepEqual(importSpecifiers(bad, false), ["../../../x"]);
  assert.ok(leavesSite("../../../x", 1));
  assert.ok(!leavesSite("../x", 1));
  assert.deepEqual(importSpecifiers('export { a } from "../../y";', false), [
    "../../y",
  ]);
  assert.deepEqual(importSpecifiers('await import("../../../z");', false), [
    "../../../z",
  ]);
  assert.deepEqual(importSpecifiers('require("../../../w");', false), [
    "../../../w",
  ]);
  assert.deepEqual(importSpecifiers('@import "../../../c.css";', true), [
    "../../../c.css",
  ]);
  const read =
    'const d = new URL("../../../docs/concept/design/", import.meta.url);';
  assert.deepEqual(importSpecifiers(read, false), []);
});

test("no source file imports a path outside site/", () => {
  const code = files.filter((path) => /\.(ts|tsx|mjs|cjs|js|css)$/.test(path));
  assert.ok(code.length > 5);
  for (const path of code) {
    // This file holds matcher fixtures that look like outside imports.
    if (path === fileURLToPath(import.meta.url)) continue;
    const rel = relative(siteRoot, path);
    const isCss = path.endsWith(".css");
    if (isCss && !rel.startsWith("app/")) continue;
    const depth = rel.split("/").length - 1;
    for (const specifier of importSpecifiers(
      readFileSync(path, "utf8"),
      isCss,
    )) {
      assert.ok(
        !leavesSite(specifier, depth),
        `${rel} imports outside site/: ${specifier}`,
      );
    }
  }
});
