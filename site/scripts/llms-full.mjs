// Writes out/llms-full.txt after the build: llms.txt first, then the main text of every page llms.txt links, read from
// the built HTML. A linked page that is missing from out/ stops the build.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../out/", import.meta.url));
const ORIGIN = "https://practical-ai-leadership.com";

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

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

// Block-level HTML to text: headings become "#" lines, list items "- " lines, other blocks paragraphs.
export function mainText(html) {
  const main = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html)?.[1];
  if (main === undefined) throw new Error("page has no <main>");
  const text = main
    .replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, "")
    .replace(
      /<h([1-6])\b[^>]*>/gi,
      (_, level) => `\n\n${"#".repeat(Number(level))} `,
    )
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/li>/gi, "")
    .replace(
      /<\/(p|div|section|article|header|footer|h[1-6]|ul|ol|table|tr|blockquote|figure)>/gi,
      "\n\n",
    )
    .replace(/<\/t[dh]>/gi, " ")
    .replace(/<[^>]+>/g, "");
  return decode(text)
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function linkedPages(llms) {
  const paths = [];
  for (const [, url] of llms.matchAll(
    /\]\((https:\/\/practical-ai-leadership\.com\/[^)\s]*)\)/g,
  )) {
    const path = new URL(url).pathname;
    if (path.endsWith(".md")) continue; // the generated Markdown versions list
    if (!paths.includes(path)) paths.push(path);
  }
  return paths;
}

export function llmsFull(llms, readPage) {
  if (!llms.startsWith("# ")) throw new Error("llms.txt must start with an H1");
  const parts = [llms.trim()];
  for (const path of linkedPages(llms))
    parts.push(
      `---\n\nSource: ${ORIGIN}${path}\n\n${mainText(readPage(path))}`,
    );
  return `${parts.join("\n\n")}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const llms = readFileSync(join(OUT, "llms.txt"), "utf8");
  const content = llmsFull(llms, (path) => {
    const file = join(OUT, path, "index.html");
    if (!existsSync(file))
      throw new Error(
        `llms.txt links ${path}, but out${path}index.html is missing`,
      );
    return readFileSync(file, "utf8");
  });
  writeFileSync(join(OUT, "llms-full.txt"), content);
  console.log(
    `llms-full.txt written: ${linkedPages(llms).length} page(s), ${content.length} characters`,
  );
}
