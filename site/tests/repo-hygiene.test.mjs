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
const FORBIDDEN = [["se", "ngi"].join(""), ["ph", "c_"].join("")];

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

test("no file contains a reference-site name or an analytics token prefix", () => {
  for (const path of files) {
    const text = readFileSync(path, "utf8").toLowerCase();
    for (const word of FORBIDDEN) {
      assert.ok(
        !text.includes(word),
        `${relative(siteRoot, path)} contains "${word}"`,
      );
    }
  }
});

test("no source file reaches a path outside site/", () => {
  const code = files.filter((path) => /\.(ts|tsx|mjs|cjs|js)$/.test(path));
  assert.ok(code.length > 5);
  for (const path of code) {
    const rel = relative(siteRoot, path);
    const depth = rel.split("/").length - 1;
    for (const line of readFileSync(path, "utf8").split("\n")) {
      const match = line.match(/["'`]((?:\.\.\/)+)/);
      if (!match) continue;
      const up = match[1].length / 3;
      assert.ok(up <= depth, `${rel} leaves site/: ${line.trim()}`);
    }
  }
});
