#!/usr/bin/env node
// Each public privacy claim is tied to the site constant it was written against
// (legal/privacy-claims.json). A changed constant, or a page that lost a required phrase or gained a
// forbidden one, fails here, so the claim and its text are reviewed in the same commit.
// Paths in the claims file are relative to the site root (the folder above scripts/).
// Usage: node scripts/check-privacy-claims.mjs [claims.json]   (exit 0: every entry holds)
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SITE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_CLAIMS = resolve(SITE_ROOT, "legal/privacy-claims.json");

const collapse = (text) => text.replace(/\s+/g, " ").trim();

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  sect: "§",
  copy: "©",
  middot: "·",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  sbquo: "‚",
  bdquo: "„",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  laquo: "«",
  raquo: "»",
};

// Tags that separate words even without a space in the source; other tags (a, em, strong) do not.
const BLOCK_TAGS =
  /^<\/?(p|br|li|ul|ol|div|section|article|header|footer|h[1-6]|table|tr|td|th|dl|dt|dd|address|blockquote|hr)\b/i;

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, body) => {
    if (body[0] === "#") {
      const code =
        body[1].toLowerCase() === "x"
          ? Number.parseInt(body.slice(2), 16)
          : Number.parseInt(body.slice(1), 10);
      return code === 160 ? " " : String.fromCodePoint(code);
    }
    return ENTITIES[body] ?? ENTITIES[body.toLowerCase()] ?? whole;
  });
}

// Page text as a reader sees it: no tags, entities decoded, whitespace collapsed, lower case.
export function pageText(raw) {
  const withoutTags = raw
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]*>/g, (tag) => (BLOCK_TAGS.test(tag) ? " " : ""));
  return collapse(decodeEntities(withoutTags)).toLowerCase();
}

function jsonValue(source, path) {
  let node = JSON.parse(source);
  for (const key of path.split(".")) {
    if (node === null || typeof node !== "object" || !(key in node))
      return undefined;
    node = node[key];
  }
  return node;
}

function checkSource(entry, source) {
  const problems = [];
  if (entry.jsonPath !== undefined) {
    if (!entry.source.endsWith(".json")) {
      return [`${entry.source}: jsonPath needs a .json source`];
    }
    let found;
    try {
      found = jsonValue(source, entry.jsonPath);
    } catch (error) {
      return [`${entry.source}: not valid JSON (${error.message})`];
    }
    if (found === undefined) {
      return [`${entry.source}: no value at ${entry.jsonPath}`];
    }
    if (String(found) !== String(entry.value)) {
      problems.push(
        `${entry.source}: ${entry.jsonPath} is ${JSON.stringify(String(found))}, the claim was written against ${JSON.stringify(String(entry.value))}`,
      );
    }
    return problems;
  }
  const matches = [...source.matchAll(new RegExp(entry.pattern, "g"))];
  if (matches.length !== entry.occurrences) {
    problems.push(
      `${entry.source}: pattern found ${matches.length} times, expected ${entry.occurrences}`,
    );
  }
  for (const match of matches) {
    const found = collapse(match[1] ?? "");
    if (found !== entry.value) {
      problems.push(
        `${entry.source}: value is ${JSON.stringify(found)}, the claim was written against ${JSON.stringify(entry.value)}`,
      );
    }
  }
  return problems;
}

// readFile(path) returns the file text or throws; a missing file becomes a clear problem.
export function checkEntry(entry, readFile) {
  const safeRead = (path, what) => {
    try {
      return readFile(path);
    } catch (error) {
      if (error.code === "ENOENT") {
        throw new Error(`${path}: ${what} file is missing`);
      }
      throw error;
    }
  };
  const problems = [];
  try {
    problems.push(...checkSource(entry, safeRead(entry.source, "source")));
    for (const page of entry.pages ?? []) {
      const text = pageText(safeRead(page, "page"));
      for (const phrase of entry.requires ?? []) {
        if (!text.includes(phrase.toLowerCase()))
          problems.push(
            `${page}: missing required phrase ${JSON.stringify(phrase)}`,
          );
      }
      for (const phrase of entry.forbids ?? []) {
        if (text.includes(phrase.toLowerCase()))
          problems.push(
            `${page}: has forbidden phrase ${JSON.stringify(phrase)}`,
          );
      }
    }
  } catch (error) {
    problems.push(error.message);
  }
  return problems;
}

// Returns a list of error strings; an empty list means every entry holds.
export function checkClaims(
  claimsPath = DEFAULT_CLAIMS,
  { root = SITE_ROOT } = {},
) {
  let claims;
  try {
    claims = JSON.parse(readFileSync(claimsPath, "utf8")).claims;
  } catch (error) {
    return [`claims file ${claimsPath}: ${error.message}`];
  }
  if (!Array.isArray(claims) || claims.length === 0)
    return ["claims file: no claims listed"];
  const readFile = (path) => readFileSync(resolve(root, path), "utf8");
  return claims.flatMap((entry) =>
    checkEntry(entry, readFile).map(
      (problem) => `privacy claim ${entry.id}: ${problem}`,
    ),
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const errors = checkClaims(
    process.argv[2] ? resolve(process.argv[2]) : DEFAULT_CLAIMS,
  );
  for (const error of errors) console.error(error);
  if (errors.length > 0) {
    console.error(
      "A public privacy claim no longer matches the site. Change the page text and the claims entry together.",
    );
    process.exit(1);
  }
  console.log("privacy claims: every entry matches its constant and its pages");
}
