// Adds the German pages to out/llms.txt after the build (P1-WP-12): one "## Seiten auf Deutsch" section with the
// German title, address and description of every page in content/pages.json, from content/de/seo.json with the
// agency term filled in. Runs before markdown-twins.mjs and llms-full.mjs, so both see the German pages.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PAGES, fillAgencyTerm } from "../lib/locales.ts";

const ORIGIN = "https://practical-ai-leadership.com";
export const HEADING = "## Seiten auf Deutsch";

export function germanSection(seo) {
  const lines = PAGES.map((page) => {
    const entry = seo.pages[page.id];
    if (!entry) throw new Error(`content/de/seo.json: no entry for ${page.id}`);
    return `- [${fillAgencyTerm(entry.title)}](${ORIGIN}${page.addressDe}): ${fillAgencyTerm(entry.description)}`;
  });
  return `${HEADING}\n\n${lines.join("\n")}\n`;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const site = fileURLToPath(new URL("..", import.meta.url));
  const out = join(site, "out", "llms.txt");
  const llms = readFileSync(out, "utf8");
  if (llms.includes(HEADING))
    throw new Error("out/llms.txt already has the German section");
  const seo = JSON.parse(
    readFileSync(join(site, "content", "de", "seo.json"), "utf8"),
  );
  writeFileSync(out, `${llms.trimEnd()}\n\n${germanSection(seo)}`);
  console.log(`llms.txt: ${PAGES.length} German pages added`);
}
