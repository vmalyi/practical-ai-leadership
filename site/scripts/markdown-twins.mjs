// Postbuild, runs before llms-full.mjs. Writes a Markdown twin (index.md) next to every built page, and appends a
// "Markdown versions" section to out/llms.txt. The page list comes from the built HTML itself: every out/**/index.html
// that carries a canonical link and a <main> is a real page. 404, _not-found and the hero films have neither, so they
// are skipped. Pages added later (for example the German pages under /de/) are covered without per-page config.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { mainText } from "./llms-full.mjs";

const OUT = fileURLToPath(new URL("../out/", import.meta.url));
const SECTION = "## Markdown versions";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name) => {
    if (name[0] === "#")
      return String.fromCodePoint(
        name[1].toLowerCase() === "x"
          ? parseInt(name.slice(2), 16)
          : Number(name.slice(1)),
      );
    return ENTITIES[name.toLowerCase()] ?? match;
  });
}

function attr(tag, name) {
  const value = new RegExp(`\\b${name}="([^"]*)"`, "i").exec(tag)?.[1];
  return value === undefined ? undefined : decode(value);
}

// Title, description and canonical URL of a built page, or null when the HTML is not a real page.
export function pageInfo(html) {
  const canonicalTag = /<link\b[^>]*\brel="canonical"[^>]*>/i.exec(html)?.[0];
  if (!canonicalTag || !/<main\b/i.test(html)) return null;
  const canonical = attr(canonicalTag, "href");
  const title = /<title>([^<]*)<\/title>/i.exec(html)?.[1];
  const descriptionTag = /<meta\b[^>]*\bname="description"[^>]*>/i.exec(
    html,
  )?.[0];
  const description = descriptionTag ? attr(descriptionTag, "content") : "";
  if (!canonical || title === undefined)
    throw new Error("page has a canonical link but no <title>");
  return {
    title: decode(title).trim(),
    description: description ?? "",
    canonical,
  };
}

export function markdownTwin(html) {
  const info = pageInfo(html);
  if (!info) return null;
  const header = [`# ${info.title}`];
  if (info.description) header.push(`> ${info.description}`);
  header.push(`Source: ${info.canonical}`);
  return `${header.join("\n\n")}\n\n${mainText(html)}\n`;
}

function* indexFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* indexFiles(path);
    else if (entry.name === "index.html") yield path;
  }
}

export function markdownSection(entries) {
  return `${SECTION}\n\n${entries
    .map(({ title, canonical }) => `- [${title}](${canonical}index.md)`)
    .join("\n")}\n`;
}

export function withSection(llms, entries) {
  const base = llms.split(`\n${SECTION}`)[0].trimEnd();
  return `${base}\n\n${markdownSection(entries)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const entries = [];
  for (const file of indexFiles(OUT)) {
    const html = readFileSync(file, "utf8");
    const twin = markdownTwin(html);
    if (twin === null) continue;
    writeFileSync(file.replace(/index\.html$/, "index.md"), twin);
    const info = pageInfo(html);
    entries.push({
      title: info.title,
      canonical: info.canonical,
      rel: relative(OUT, file).split(sep).join("/"),
    });
  }
  if (entries.length === 0) throw new Error("no page found in out/");
  entries.sort((a, b) => a.canonical.localeCompare(b.canonical));
  const llmsFile = join(OUT, "llms.txt");
  writeFileSync(llmsFile, withSection(readFileSync(llmsFile, "utf8"), entries));
  console.log(`markdown twins written: ${entries.length} page(s)`);
}
