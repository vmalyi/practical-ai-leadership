// The language check (P1-WP-12): every exported page and the sitemap must agree
// on languages. It fails the build when a page names an alternate that is not that language's own page, when
// alternates are not mutual, when x-default is not the English page, when <html lang> differs from what the
// alternates say, when a page's canonical points elsewhere, or when the sitemap and a page disagree. PAL adds: every
// page of content/pages.json is built in both languages, and a German page links only to pages that exist and, apart
// from the language switch, only to German pages. The hero films (videos/, videos-de/) are not pages.
// usage: node scripts/verify-languages.mjs [out dir]
import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { DEFAULT_LOCALE, PAGES } from "../lib/locales.ts";

const ORIGIN = "https://practical-ai-leadership.com";

// One built page: its path, <html lang>, canonical, alternates and noindex flag.
export function readPage(path, html) {
  const head = html.split("</head>")[0];
  const body = html.slice(head.length);
  const alternates = {};
  for (const match of head.matchAll(
    /<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"\/?>/g,
  ))
    alternates[match[1]] = match[2];
  return {
    path,
    lang: /<html lang="([^"]+)"/.exec(html)?.[1] ?? null,
    canonical: /<link rel="canonical" href="([^"]+)"/.exec(head)?.[1] ?? null,
    alternates,
    noindex: /name="robots" content="[^"]*noindex/.test(head),
    // Internal links of the page body: [href, is a language-switch link].
    links: [...body.matchAll(/<a\b[^>]*>/g)].flatMap(([tag]) => {
      const href = /\bhref="(\/[^"#?]*)/.exec(tag)?.[1];
      return href ? [[href, /class="lang-option"/.test(tag)]] : [];
    }),
  };
}

// The sitemap's alternates per listed URL.
export function readSitemap(xml) {
  const urls = new Map();
  for (const block of xml.split("<url>").slice(1)) {
    const loc = /<loc>([^<]+)<\/loc>/.exec(block)?.[1];
    const alternates = {};
    for (const match of block.matchAll(
      /<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g,
    ))
      alternates[match[1]] = match[2];
    if (loc) urls.set(loc, alternates);
  }
  return urls;
}

const same = (a, b) =>
  JSON.stringify(Object.entries(a).sort()) ===
  JSON.stringify(Object.entries(b).sort());

// Every broken rule, as one line each; an empty list passes.
export function languageProblems(pages, sitemapXml) {
  const problems = [];
  const byUrl = new Map(pages.map((page) => [`${ORIGIN}${page.path}`, page]));
  const sitemap = readSitemap(sitemapXml);
  for (const page of pages) {
    if (page.noindex) continue;
    const own = `${ORIGIN}${page.path}`;
    const listed = sitemap.has(own);
    const codes = Object.keys(page.alternates);
    if ((listed || codes.length) && page.canonical !== own)
      problems.push(
        `${page.path}: canonical is ${page.canonical}, not the page itself`,
      );
    if (listed && !same(sitemap.get(own), page.alternates))
      problems.push(`${page.path}: sitemap alternates differ from the page's`);
    if (!codes.length) continue;
    const languages = codes.filter((code) => code !== "x-default");
    if (page.alternates[page.lang] !== own)
      problems.push(
        `${page.path}: no alternate names it in its own language (${page.lang})`,
      );
    if (page.alternates["x-default"] !== page.alternates[DEFAULT_LOCALE])
      problems.push(
        `${page.path}: x-default is not the ${DEFAULT_LOCALE} page`,
      );
    for (const code of languages) {
      const url = page.alternates[code];
      const target = byUrl.get(url);
      if (!target) {
        problems.push(
          `${page.path}: ${code} alternate ${url} is not an exported page`,
        );
        continue;
      }
      if (target.noindex)
        problems.push(`${page.path}: ${code} alternate ${url} is noindex`);
      if (target.canonical !== url)
        problems.push(
          `${page.path}: ${code} alternate ${url} has canonical ${target.canonical}`,
        );
      if (target.lang !== code)
        problems.push(
          `${page.path}: ${code} alternate ${url} says <html lang="${target.lang}">`,
        );
      if (!same(target.alternates, page.alternates))
        problems.push(
          `${page.path}: ${code} alternate ${url} does not name the same versions`,
        );
      if (!sitemap.has(url))
        problems.push(
          `${page.path}: ${code} alternate ${url} is missing from the sitemap`,
        );
    }
  }
  return problems;
}

// PAL rules on top of the shared ones: the page table is built in full, in the right language, and German pages
// link only within the German site (the switch excepted) and only to pages that exist. `table` is
// content/pages.json's pages; tests pass their own.
export function siteProblems(pages, table = PAGES) {
  const problems = [];
  const byPath = new Map(pages.map((page) => [page.path, page]));
  for (const entry of table)
    for (const [path, lang] of [
      [entry.address, "en"],
      [entry.addressDe, "de"],
    ]) {
      const page = byPath.get(path);
      if (!page) problems.push(`${path}: ${entry.id} (${lang}) is not built`);
      else if (page.lang !== lang)
        problems.push(`${path}: <html lang="${page.lang}">, not ${lang}`);
    }
  const german = new Set(table.map((entry) => entry.addressDe));
  for (const page of pages) {
    for (const [href, isSwitch] of page.links ?? []) {
      const path = href.endsWith("/") ? href : `${href}/`;
      // Hero films: each language plays its own films.
      const film = /^\/(videos|videos-de)\//.exec(path)?.[1];
      if (film) {
        if ((film === "videos-de") !== (page.lang === "de"))
          problems.push(
            `${page.path}: plays the other language's film ${href}`,
          );
        continue;
      }
      const isPageLink = !/\.[a-z0-9]+\/$/i.test(path);
      if (isPageLink && !byPath.has(path))
        problems.push(`${page.path}: links to ${href}, which is not built`);
      if (page.lang === "de" && isPageLink && !isSwitch && !german.has(path))
        problems.push(`${page.path}: German page links to ${href}`);
    }
  }
  return problems;
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name === "index.html" ? [path] : [];
  });
}

// The exported pages of an out/ folder, as /path/ URLs.
export function exportedPages(out) {
  return htmlFiles(out)
    .filter(
      (file) =>
        !file.startsWith(join(out, "videos") + sep) &&
        !file.startsWith(join(out, "videos-de") + sep),
    )
    .map((file) => {
      const dir = relative(out, file).split(sep).slice(0, -1).join("/");
      return readPage(dir ? `/${dir}/` : "/", readFileSync(file, "utf8"));
    });
}

// Run as a script (also through a symlinked path such as /tmp on macOS).
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href
) {
  const out = process.argv[2] ?? new URL("../out/", import.meta.url).pathname;
  const pages = exportedPages(out);
  const problems = [
    ...languageProblems(pages, readFileSync(join(out, "sitemap.xml"), "utf8")),
    ...siteProblems(pages),
  ];
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  const translated = pages.filter(
    (page) => Object.keys(page.alternates).length,
  );
  console.log(
    `language check: pass (${pages.length} pages, ${translated.length} with language versions)`,
  );
}
