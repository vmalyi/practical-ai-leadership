#!/usr/bin/env node
// Checks every practical-ai-leadership.com link in a text before it is sent or published: each one must carry the tags
// that ops/scripts/link.mjs builds, use no other key, and point to a page of the site.
// Rules: docs/concept/analytics/pal-link-tagging.md. Usage: node ops/scripts/link-check.mjs <file> [file ...]
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLink, TAG_KEYS } from "./link.mjs";

// The site's own files link between PAL pages. Those links stay untagged by rule: a tag would replace the visitor's
// real first source.
export function inSite(file) {
  return resolve(file).split("/").includes("site");
}

// Bare "practical-ai-leadership.com/..." counts too: LinkedIn and most editors turn it into a link. Mail addresses and
// other subdomains are skipped. The visible text of a Markdown or HTML link is skipped; its target is checked.
const LINK = /(?<![\w@.-])(?:https?:\/\/)?(?:www\.)?practical-ai-leadership\.com(?![\w-])(?:[/?#][^\s<>"'`)\]]*)?/giu;

export function checkText(text) {
  const findings = [];
  let links = 0;
  text.split("\n").forEach((line, index) => {
    for (const match of line.matchAll(LINK)) {
      const raw = match[0].replace(/[.,;:!?*_]+$/u, "");
      const before = line.slice(0, match.index);
      const after = line.slice(match.index + raw.length);
      if ((before.endsWith("[") && after.startsWith("](")) || (before.endsWith(">") && after.startsWith("</a>"))) continue;
      links += 1;
      const problem = linkProblem(raw);
      if (problem) findings.push({ line: index + 1, link: raw, problem });
    }
  });
  return { links, findings };
}

function linkProblem(raw) {
  const url = new URL(/^https?:\/\//iu.test(raw) ? raw : `https://${raw}`);
  if (url.hostname.startsWith("www.")) return "use practical-ai-leadership.com without www";
  const keys = [...new Set(url.searchParams.keys())];
  const extra = keys.filter((key) => !TAG_KEYS.includes(key));
  if (extra.length) return `key not allowed (${extra.join(", ")}); only ${TAG_KEYS.join(", ")}`;
  const repeated = TAG_KEYS.filter((key) => url.searchParams.getAll(key).length > 1);
  if (repeated.length) return `repeated key (${repeated.join(", ")})`;
  const tag = (key) => url.searchParams.get(key) ?? undefined;
  const missing = ["utm_source", "utm_medium", "utm_campaign"].filter((key) => !tag(key));
  if (missing.length) return `untagged (missing ${missing.join(", ")}); build it with node ops/scripts/link.mjs`;
  try {
    buildLink({
      source: tag("utm_source"),
      medium: tag("utm_medium"),
      campaign: tag("utm_campaign"),
      content: tag("utm_content"),
      path: url.pathname,
    });
  } catch (error) {
    return error.message;
  }
  return undefined;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.error("Usage: node ops/scripts/link-check.mjs <file> [file ...]");
    process.exit(2);
  }
  let total = 0;
  let bad = 0;
  for (const file of files) {
    if (inSite(file)) {
      console.log(`${file}: a file of the site; its links between pages stay untagged by rule.`);
      continue;
    }
    const { links, findings } = checkText(readFileSync(file, "utf8"));
    total += links;
    bad += findings.length;
    for (const { line, link, problem } of findings) console.error(`${file}:${line}: ${link}: ${problem}`);
  }
  if (bad) {
    console.error(`${bad} of ${total} practical-ai-leadership.com links need fixing.`);
    process.exit(1);
  }
  console.log(`${total} practical-ai-leadership.com links, all tagged.`);
}
