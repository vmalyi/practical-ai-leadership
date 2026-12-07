import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  markdownSection,
  markdownTwin,
  pageInfo,
  withSection,
} from "../scripts/markdown-twins.mjs";

const OUT = fileURLToPath(new URL("../out/", import.meta.url));
const ORIGIN = "https://practical-ai-leadership.com";

function* indexHtml(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* indexHtml(path);
    else if (entry.name === "index.html") yield path;
  }
}
const realPages = () =>
  [...indexHtml(OUT)].filter((file) => pageInfo(readFileSync(file, "utf8")));

const sample =
  '<html><head><title>A &amp; B</title><meta name="description" content="Desc &quot;x&quot;"/><link rel="canonical" href="https://practical-ai-leadership.com/a/"/></head><body><main><h1>A</h1><p>Text here</p></main></body></html>';

test("markdownTwin: title, description, source, then the main text", () => {
  assert.equal(
    markdownTwin(sample),
    '# A & B\n\n> Desc "x"\n\nSource: https://practical-ai-leadership.com/a/\n\n# A\n\nText here\n',
  );
  assert.equal(markdownTwin(sample), markdownTwin(sample), "deterministic");
});

test("pageInfo: pages without a canonical link or <main> are not pages", () => {
  assert.equal(pageInfo("<html><body><main>x</main></body></html>"), null);
  assert.equal(
    pageInfo('<link rel="canonical" href="https://x.test/"/><body>x</body>'),
    null,
  );
});

test("withSection: appends the section once, also on a second run", () => {
  const entries = [{ title: "A", canonical: `${ORIGIN}/a/` }];
  const once = withSection("# T\n\n- [x](https://e.test/)\n", entries);
  assert.ok(once.endsWith(`- [A](${ORIGIN}/a/index.md)\n`));
  assert.equal(withSection(once, entries), once);
  assert.ok(markdownSection(entries).startsWith("## Markdown versions\n"));
});

test("built site: every real page has an index.md with title, source and text", () => {
  const pages = realPages();
  assert.ok(pages.length >= 16, `found ${pages.length} pages`);
  for (const file of pages) {
    const mdFile = file.replace(/index\.html$/, "index.md");
    assert.ok(existsSync(mdFile), `${mdFile} is missing`);
    const md = readFileSync(mdFile, "utf8");
    assert.match(md, /^# .+/, `${mdFile}: title line`);
    assert.match(md, /^Source: https:\/\/\S+\/$/m, `${mdFile}: Source line`);
    assert.ok(md.length > 500, `${mdFile}: too short`);
  }
});

test("built site: 404 and the hero films get no Markdown twin", () => {
  for (const path of ["404", "_not-found", "videos/home-film"])
    assert.equal(existsSync(join(OUT, path, "index.md")), false, path);
});

test("built llms.txt and llms-full.txt list every Markdown version", () => {
  const llms = readFileSync(join(OUT, "llms.txt"), "utf8");
  const full = readFileSync(join(OUT, "llms-full.txt"), "utf8");
  assert.match(llms, /^## Markdown versions$/m);
  assert.ok(full.startsWith(llms.trim()));
  for (const file of realPages()) {
    const md = readFileSync(file.replace(/index\.html$/, "index.md"), "utf8");
    const canonical = /^Source: (\S+)$/m.exec(md)[1];
    assert.ok(llms.includes(`](${canonical}index.md)`), canonical);
  }
});

test("_headers serves every .md file as Markdown", () => {
  const headers = readFileSync(
    new URL("../public/_headers", import.meta.url),
    "utf8",
  );
  assert.match(
    headers,
    /^\/\*\.md\n {2}Content-Type: text\/markdown; charset=utf-8$/m,
  );
});

test("robots: AI crawlers are allowed, the six scrapers stay blocked", () => {
  const robots = readFileSync(join(OUT, "robots.txt"), "utf8");
  const groups = robots.split(/\n\s*\n/).map((block) => ({
    agents: [...block.matchAll(/^User-Agent: (.+)$/gim)].map((m) => m[1]),
    allow: /^Allow: \//m.test(block),
    disallow: /^Disallow: \//m.test(block),
  }));
  const find = (agent) => groups.find((group) => group.agents.includes(agent));
  for (const agent of [
    "meta-externalagent",
    "CCBot",
    "Bytespider",
    "ElevenlabsCrawler",
    "Reflectionbot",
  ])
    assert.equal(find(agent)?.allow, true, `${agent} allowed`);
  for (const agent of [
    "meta-externalads",
    "AwarioSmartBot",
    "AwarioRssBot",
    "Barkrowler",
    "SERankingBacklinksBot",
    "SpiderLing",
  ])
    assert.equal(find(agent)?.disallow, true, `${agent} blocked`);
});
