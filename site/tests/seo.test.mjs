import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { linkedPages, llmsFull, mainText } from "../scripts/llms-full.mjs";
import { INDEXNOW_KEY, indexNowBody, sitemapUrls } from "../lib/indexnow.ts";

const ORIGIN = "https://practical-ai-leadership.com";
const read = (relative) =>
  readFileSync(new URL(relative, import.meta.url), "utf8");
const pages = JSON.parse(read("../content/pages.json")).pages;
const seo = JSON.parse(read("../content/seo.json")).pages;

test("seo.json has one entry per page id, imprint and privacy marked as defaults", () => {
  assert.equal(Object.keys(seo).length, 16);
  assert.deepEqual(
    Object.keys(seo).sort(),
    pages.map((page) => page.id).sort(),
  );
  for (const id of ["imprint", "privacy"])
    assert.equal(seo[id].source, "coordinator-default", id);
});

test("titles are at most 60 characters, descriptions at most 155, all unique", () => {
  for (const [id, entry] of Object.entries(seo)) {
    assert.ok(entry.title.length <= 60, `${id} title ${entry.title.length}`);
    assert.ok(
      entry.description.length <= 155,
      `${id} description ${entry.description.length}`,
    );
  }
  const titles = Object.values(seo).map((entry) => entry.title);
  const descriptions = Object.values(seo).map((entry) => entry.description);
  assert.equal(new Set(titles).size, 16);
  assert.equal(new Set(descriptions).size, 16);
});

test("built sitemap.xml lists exactly the 16 page addresses in both languages (P1-WP-12)", () => {
  const urls = sitemapUrls(
    readFileSync(new URL("../out/sitemap.xml", import.meta.url), "utf8"),
  );
  assert.equal(urls.length, 32);
  assert.deepEqual(
    [...urls].sort(),
    pages
      .flatMap((page) => [page.address, page.addressDe])
      .map((path) => `${ORIGIN}${path}`)
      .sort(),
  );
});

test("built robots.txt carries the Content Signal and the sitemap line", () => {
  const robots = readFileSync(
    new URL("../out/robots.txt", import.meta.url),
    "utf8",
  );
  assert.match(
    robots,
    /Content-Signal: search=yes, ai-input=yes, ai-train=yes/,
  );
  assert.match(
    robots,
    /^Sitemap: https:\/\/practical-ai-leadership\.com\/sitemap\.xml$/m,
  );
});

test("built llms.txt lists all 16 page URLs and is served as text", () => {
  const llms = readFileSync(
    new URL("../out/llms.txt", import.meta.url),
    "utf8",
  );
  assert.match(llms, /^# Practical AI Leadership$/m);
  for (const page of pages)
    assert.ok(llms.includes(`](${ORIGIN}${page.address}):`), page.address);
  const headers = readFileSync(
    new URL("../public/_headers", import.meta.url),
    "utf8",
  );
  assert.equal(
    headers.trim(),
    [
      '/\n  Link: </llms.txt>; rel="describedby"; type="text/plain"',
      "/llms.txt\n  Content-Type: text/plain; charset=utf-8",
      "/llms-full.txt\n  Content-Type: text/plain; charset=utf-8",
      "/*.md\n  Content-Type: text/markdown; charset=utf-8",
      // Hero films are iframe content, not pages: Google indexes them only inside the page that embeds them.
      "/videos/*\n  X-Robots-Tag: noindex, indexifembedded",
      "/videos-de/*\n  X-Robots-Tag: noindex, indexifembedded",
    ].join("\n\n"),
  );
});

test("llms-full: mainText turns a page into Markdown-like text", () => {
  const html =
    "<html><body><header>skip</header><main><h1>A &amp; B</h1><p>One <b>two</b></p><ul><li>x</li><li>y</li></ul><script>bad()</script></main><footer>skip</footer></body></html>";
  assert.equal(mainText(html), "# A & B\n\nOne two\n\n- x\n- y");
  assert.throws(
    () => mainText("<html><body>no main</body></html>"),
    /no <main>/,
  );
});

test("llms-full: linkedPages keeps own-domain paths once, in order", () => {
  const llms = `# T\n- [A](${ORIGIN}/a/): x\n- [B](${ORIGIN}/b/): y\n- [A again](${ORIGIN}/a/): z\n- [Other](https://example.com/c/): w\n- [Look-alike](https://practical-ai-leadership-com.example/d/): v`;
  assert.deepEqual(linkedPages(llms), ["/a/", "/b/"]);
});

test("llms-full: llmsFull puts llms.txt first, then one Source block per linked page", () => {
  const llms = `# T\n\n- [A](${ORIGIN}/a/): x\n- [B](${ORIGIN}/b/): y\n`;
  const out = llmsFull(llms, (path) => `<main><h1>Page ${path}</h1></main>`);
  assert.ok(out.startsWith(llms.trim()));
  assert.ok(out.includes(`---\n\nSource: ${ORIGIN}/a/\n\n# Page /a/`));
  assert.ok(out.includes(`Source: ${ORIGIN}/b/\n\n# Page /b/`));
  assert.ok(out.endsWith("\n"));
  assert.throws(
    () => llmsFull("no heading", () => ""),
    /must start with an H1/,
  );
  assert.throws(() => llmsFull(llms, () => "<p>no main</p>"), /no <main>/);
});

test("built llms-full.txt starts with llms.txt and has one Source entry per page", () => {
  const llms = readFileSync(
    new URL("../out/llms.txt", import.meta.url),
    "utf8",
  );
  const full = readFileSync(
    new URL("../out/llms-full.txt", import.meta.url),
    "utf8",
  );
  assert.ok(full.startsWith(llms.trim()));
  const sources = [
    ...full.matchAll(
      /^Source: (https:\/\/practical-ai-leadership\.com\/\S*)$/gm,
    ),
  ];
  assert.ok(sources.length > 0, "no Source entries");
  assert.equal(sources.length, 32);
  assert.deepEqual(
    sources.map((m) => m[1]).sort(),
    pages
      .flatMap((page) => [page.address, page.addressDe])
      .map((path) => `${ORIGIN}${path}`)
      .sort(),
  );
});

test("the IndexNow key file holds only the 32-hex key", () => {
  assert.match(INDEXNOW_KEY, /^[0-9a-f]{32}$/);
  assert.equal(read(`../public/${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
  const keyFiles = readdirSync(new URL("../public/", import.meta.url)).filter(
    (name) => /^[0-9a-f]{32}\.txt$/.test(name),
  );
  assert.deepEqual(keyFiles, [`${INDEXNOW_KEY}.txt`]);
});

test("IndexNow body: host, key location, and sitemap-only URLs", () => {
  const xml = `<urlset>${pages
    .map((page) => `<url><loc>${ORIGIN}${page.address}</loc></url>`)
    .join("")}</urlset>`;
  const all = indexNowBody(xml);
  assert.equal(all.host, "practical-ai-leadership.com");
  assert.equal(all.keyLocation, `${ORIGIN}/${INDEXNOW_KEY}.txt`);
  assert.equal(all.urlList.length, 16);
  const some = indexNowBody(xml, ["/about/", "/about/"]);
  assert.deepEqual(some.urlList, [`${ORIGIN}/about/`]);
  assert.throws(() => indexNowBody(xml, ["/missing/"]), /not in the sitemap/);
  assert.throws(() => indexNowBody("<urlset></urlset>"), /1 to 10,000/);
});

test("prepare_environment_headers: staging adds noindex once, production removes it", () => {
  const root = mkdtempSync(join(tmpdir(), "pal-headers-"));
  mkdirSync(join(root, "scripts"));
  mkdirSync(join(root, "out"));
  copyFileSync(
    fileURLToPath(
      new URL("../scripts/prepare_environment_headers.mjs", import.meta.url),
    ),
    join(root, "scripts", "prepare_environment_headers.mjs"),
  );
  const headersFile = join(root, "out", "_headers");
  // The film rule must survive both environments: only the site-wide Stage rule is added and removed.
  const base =
    "/llms.txt\n  Content-Type: text/plain; charset=utf-8\n\n/videos/*\n  X-Robots-Tag: noindex, indexifembedded\n";
  writeFileSync(headersFile, base);
  const robotsFile = join(root, "out", "robots.txt");
  const builtRobots =
    "User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n";
  writeFileSync(robotsFile, builtRobots);
  const run = (argument) =>
    spawnSync(
      process.execPath,
      [
        join(root, "scripts", "prepare_environment_headers.mjs"),
        ...(argument ? [argument] : []),
      ],
      { encoding: "utf8" },
    );
  const noindex = "X-Robots-Tag: noindex, nofollow";
  const count = () =>
    readFileSync(headersFile, "utf8").split(noindex).length - 1;

  assert.equal(run("staging").status, 0);
  assert.equal(count(), 1);
  assert.equal(run("staging").status, 0);
  assert.equal(count(), 1, "staging twice adds the header once");
  assert.ok(readFileSync(headersFile, "utf8").startsWith(base.trimEnd()));
  assert.equal(
    readFileSync(robotsFile, "utf8"),
    builtRobots,
    "staging leaves the built robots.txt byte-identical (noindex header only, as on the reference Stage)",
  );
  writeFileSync(robotsFile, builtRobots);
  assert.equal(run("production").status, 0);
  assert.equal(
    readFileSync(robotsFile, "utf8"),
    builtRobots,
    "production leaves the built robots.txt byte-identical",
  );
  assert.equal(count(), 0);
  assert.equal(run("production").status, 0);
  assert.equal(
    readFileSync(headersFile, "utf8"),
    base,
    "production restores the original",
  );
  assert.equal(run("preview").status, 2);
  assert.equal(run().status, 2);
});
