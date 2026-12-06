import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const ORIGIN = "https://practical-ai-leadership.com";
const read = (relative) =>
  readFileSync(new URL(relative, import.meta.url), "utf8");
const pages = JSON.parse(read("../content/pages.json")).pages;
const seo = JSON.parse(read("../content/seo.json")).pages;

const decode = (text) =>
  text
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

function builtFile(address) {
  return new URL(`../out${address}index.html`, import.meta.url);
}

function metaContent(html, attribute, name) {
  const tags = html.match(/<meta\b[^>]*>/g) ?? [];
  for (const tag of tags) {
    const key = tag.match(new RegExp(`\\b${attribute}="([^"]*)"`));
    if (key && key[1] === name) {
      const content = tag.match(/\bcontent="([^"]*)"/);
      return content ? decode(content[1]) : undefined;
    }
  }
  return undefined;
}

// enable when P1-WP-06 pages call pageMetadata
test.skip("every built page declares its approved title, description, canonical, Open Graph and X tags", () => {
  assert.equal(pages.length, 16);
  for (const page of pages) {
    const file = builtFile(page.address);
    assert.ok(existsSync(file), `${page.address} is built`);
    const html = readFileSync(file, "utf8");
    const { title, description } = seo[page.id];
    const url = `${ORIGIN}${page.address}`;
    const image = `${ORIGIN}/og/${page.id}.png`;

    const titles = html.match(/<title>([^<]*)<\/title>/g) ?? [];
    assert.equal(titles.length, 1, `${page.address} has one <title>`);
    assert.equal(
      decode(titles[0].slice(7, -8)),
      title,
      `${page.address} title`,
    );
    assert.equal(metaContent(html, "name", "description"), description);

    const canonicals = html.match(/<link\b[^>]*rel="canonical"[^>]*>/g) ?? [];
    assert.equal(canonicals.length, 1, `${page.address} has one canonical`);
    assert.ok(
      canonicals[0].includes(`href="${url}"`),
      `${page.address} canonical`,
    );

    assert.equal(metaContent(html, "property", "og:type"), "website");
    assert.equal(
      metaContent(html, "property", "og:site_name"),
      "Practical AI Leadership",
    );
    assert.equal(metaContent(html, "property", "og:url"), url);
    assert.equal(metaContent(html, "property", "og:title"), title);
    assert.equal(metaContent(html, "property", "og:description"), description);
    assert.equal(metaContent(html, "property", "og:image"), image);
    assert.equal(metaContent(html, "property", "og:image:width"), "1200");
    assert.equal(metaContent(html, "property", "og:image:height"), "630");
    assert.equal(metaContent(html, "property", "og:image:alt"), title);

    assert.equal(
      metaContent(html, "name", "twitter:card"),
      "summary_large_image",
    );
    assert.equal(metaContent(html, "name", "twitter:title"), title);
    assert.equal(metaContent(html, "name", "twitter:description"), description);
    assert.equal(metaContent(html, "name", "twitter:image"), image);
  }
});
