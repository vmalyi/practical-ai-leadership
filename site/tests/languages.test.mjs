import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import vm from "node:vm";
import {
  AGENCY_TERM_DE,
  GERMAN_PAGE_SCRIPT,
  LANGUAGE_CHOICE_KEY,
  PAGES,
  alternatesFor,
  fillAgencyTerm,
  languageRedirectScript,
  localeOfPath,
  localized,
  switchTargets,
} from "../lib/locales.ts";
import { germanSection } from "../scripts/llms-de.mjs";
import {
  languageProblems,
  readPage,
  siteProblems,
} from "../scripts/verify-languages.mjs";

// P1-WP-12: one table for every language's URL, the browser-language redirect, and a check
// that fails the build when a page, its versions and the sitemap disagree.

const OUT = fileURLToPath(new URL("../out/", import.meta.url));
const ORIGIN = "https://practical-ai-leadership.com";

test("the page table pairs every English address with one German address", () => {
  assert.equal(PAGES.length, 16);
  const german = PAGES.map((page) => page.addressDe);
  assert.equal(new Set(german).size, PAGES.length, "German addresses repeat");
  for (const page of PAGES) {
    assert.match(page.addressDe, /^\/de\/([a-z0-9-]+\/)*$/, page.id);
    assert.ok(!/personal(vermittlung|beratung)/.test(page.addressDe), page.id);
    assert.equal(page.breadcrumbDe.length, page.breadcrumb.length, page.id);
    assert.equal(localized(page.address, "de"), page.addressDe);
    assert.equal(localized(page.addressDe, "en"), page.address);
    assert.equal(localeOfPath(page.address), "en");
    assert.equal(localeOfPath(page.addressDe), "de");
  }
  assert.throws(() => localized("/nowhere/", "de"), /no page/);
});

test("alternates and switch targets come from the table", () => {
  assert.deepEqual(alternatesFor("challenges", "de"), {
    canonical: "/de/recruiting-herausforderungen/",
    languages: {
      en: "/challenges/",
      de: "/de/recruiting-herausforderungen/",
      "x-default": "/challenges/",
    },
  });
  assert.deepEqual(alternatesFor("home", "en").canonical, "/");
  // English carries ?lang=en so a German browser keeps the English choice.
  assert.deepEqual(switchTargets("about"), {
    en: "/about/?lang=en",
    de: "/de/ueber-mich/",
  });
});

test("the agency term is one constant", () => {
  assert.equal(
    fillAgencyTerm("Für {agencies} und Ihre {agency}."),
    `Für ${AGENCY_TERM_DE.plural} und Ihre ${AGENCY_TERM_DE.singular}.`,
  );
});

function redirect({
  id = "about",
  search = "",
  languages = ["en-US"],
  stored,
  referrer,
  script,
}) {
  const store = new Map(stored ? [[LANGUAGE_CHOICE_KEY, stored]] : []);
  const moves = [];
  vm.runInNewContext(script ?? languageRedirectScript(id), {
    URLSearchParams,
    URL,
    ...(referrer === undefined ? {} : { document: { referrer } }),
    location: {
      hostname: "practical-ai-leadership.com",
      pathname: "/",
      search,
      hash: "",
      replace: (to) => moves.push(to),
    },
    navigator: { languages, language: languages[0] },
    window: {
      sessionStorage: {
        getItem: (key) => store.get(key) ?? null,
        setItem: (key, value) => store.set(key, value),
        removeItem: (key) => store.delete(key),
      },
    },
  });
  return { moves, store };
}

test("German browsers on an English page go to its German page", () => {
  for (const page of PAGES) {
    const id = page.id;
    assert.deepEqual(redirect({ id, languages: ["de-DE", "en"] }).moves, [
      page.addressDe,
    ]);
    assert.deepEqual(redirect({ id, languages: ["de-AT"] }).moves, [
      page.addressDe,
    ]);
    assert.deepEqual(redirect({ id, languages: ["en-GB", "de"] }).moves, []);
    assert.deepEqual(redirect({ id, search: "?lang=de" }).moves, [
      page.addressDe,
    ]);
    const chose = redirect({ id, search: "?lang=en", languages: ["de-DE"] });
    assert.deepEqual(chose.moves, []);
    assert.equal(chose.store.get(LANGUAGE_CHOICE_KEY), "en");
    assert.deepEqual(
      redirect({ id, languages: ["de"], stored: "en" }).moves,
      [],
    );
  }
  assert.deepEqual(redirect({ search: "?utm_source=x&lang=de" }).moves, [
    "/de/ueber-mich/?utm_source=x",
  ]);
  assert.deepEqual(redirect({ languages: ["fr-FR"] }).moves, []);
  // "deu" or "dex" are not German by primary subtag.
  assert.deepEqual(redirect({ languages: ["dex"] }).moves, []);
  // The referring site's host rides along, never its path; our own pages and no referrer add nothing.
  assert.deepEqual(
    redirect({
      search: "?utm_source=linkedin",
      languages: ["de-DE"],
      referrer: "https://www.linkedin.com/in/someone/?x=1",
    }).moves,
    ["/de/ueber-mich/?utm_source=linkedin&from=www.linkedin.com"],
  );
  for (const referrer of [
    "",
    "https://practical-ai-leadership.com/challenges/",
    "not a url",
  ])
    assert.deepEqual(redirect({ languages: ["de-DE"], referrer }).moves, [
      "/de/ueber-mich/",
    ]);
});

test("opening a German page ends an English choice", () => {
  const { store } = redirect({ script: GERMAN_PAGE_SCRIPT, stored: "en" });
  assert.equal(store.has(LANGUAGE_CHOICE_KEY), false);
});

// A small export: one page in both languages, plus one English-only page.
function site(edit = (pages) => pages) {
  const languages = {
    en: "/x/",
    de: "/de/x/",
    "x-default": "/x/",
  };
  const pages = [
    ["/x/", "en"],
    ["/de/x/", "de"],
  ].map(([path, lang]) => ({
    path,
    lang,
    head: [
      `<link rel="canonical" href="${ORIGIN}${path}"/>`,
      ...Object.entries(languages).map(
        ([code, url]) =>
          `<link rel="alternate" hrefLang="${code}" href="${ORIGIN}${url}"/>`,
      ),
    ],
  }));
  pages.push({
    path: "/only/",
    lang: "en",
    head: [`<link rel="canonical" href="${ORIGIN}/only/"/>`],
  });
  const built = edit(pages).map((page) =>
    readPage(
      page.path,
      `<html lang="${page.lang}"><head>${page.head.join("")}</head><body>${page.body ?? ""}</body>`,
    ),
  );
  const links = Object.entries(languages)
    .map(
      ([code, url]) =>
        `<xhtml:link rel="alternate" hreflang="${code}" href="${ORIGIN}${url}" />`,
    )
    .join("");
  const sitemap = [
    `<url><loc>${ORIGIN}/x/</loc>${links}</url>`,
    `<url><loc>${ORIGIN}/de/x/</loc>${links}</url>`,
    `<url><loc>${ORIGIN}/only/</loc></url>`,
  ].join("");
  return [built, sitemap];
}

const TABLE = [{ id: "x", address: "/x/", addressDe: "/de/x/" }];

test("the language check passes a consistent site", () => {
  const [pages, sitemap] = site();
  assert.deepEqual(languageProblems(pages, sitemap), []);
  assert.deepEqual(siteProblems(pages, TABLE), []);
});

test("the language check fails each broken case", () => {
  const broken = (edit) => languageProblems(...site(edit)).join("\n");
  // A German alternate whose page canonicalizes to English.
  assert.match(
    broken((pages) => {
      pages[1].head[0] = `<link rel="canonical" href="${ORIGIN}/x/"/>`;
      return pages;
    }),
    /has canonical https:\/\/practical-ai-leadership\.com\/x\//,
  );
  assert.match(
    broken((pages) => {
      pages[1].lang = "en";
      return pages;
    }),
    /says <html lang="en">/,
  );
  assert.match(
    broken((pages) => {
      pages[1].head = pages[1].head.filter(
        (tag) => !tag.includes('hrefLang="x-default"'),
      );
      return pages;
    }),
    /does not name the same versions|x-default is not/,
  );
  assert.match(
    broken((pages) => {
      pages[0].head = pages[0].head.map((tag) =>
        tag.includes('hrefLang="x-default"')
          ? tag.replace("/x/", "/de/x/")
          : tag,
      );
      return pages;
    }),
    /x-default is not the en page/,
  );
  assert.match(
    broken((pages) => pages.filter((page) => page.path !== "/de/x/")),
    /is not an exported page/,
  );
  assert.match(
    broken((pages) => {
      pages[2].head[0] = `<link rel="canonical" href="${ORIGIN}/"/>`;
      return pages;
    }),
    /\/only\/: canonical is https:\/\/practical-ai-leadership\.com\/, not the page itself/,
  );
  assert.match(
    broken((pages) => {
      pages[1].head.push('<meta name="robots" content="noindex"/>');
      return pages;
    }),
    /alternate https:\/\/practical-ai-leadership\.com\/de\/x\/ is noindex/,
  );
  const [pages, sitemap] = site();
  assert.match(
    languageProblems(
      pages,
      sitemap.replace(/<xhtml:link[^>]*hreflang="de"[^>]*\/>/, ""),
    ).join("\n"),
    /sitemap alternates differ/,
  );
});

test("the site check fails a missing page, a wrong language, and German links out of the German site", () => {
  const problems = (edit) => siteProblems(site(edit)[0], TABLE).join("\n");
  assert.match(
    problems((pages) => pages.filter((page) => page.path !== "/de/x/")),
    /\/de\/x\/: x \(de\) is not built/,
  );
  assert.match(
    problems((pages) => {
      pages[1].lang = "en";
      return pages;
    }),
    /<html lang="en">, not de/,
  );
  assert.match(
    problems((pages) => {
      pages[1].body = '<a href="/x/">English</a>';
      return pages;
    }),
    /German page links to \/x\//,
  );
  assert.match(
    problems((pages) => {
      pages[0].body = '<a href="/gone/">Gone</a>';
      return pages;
    }),
    /links to \/gone\/, which is not built/,
  );
  assert.match(
    problems((pages) => {
      pages[1].body = '<a href="/videos/home-film/">Film</a>';
      return pages;
    }),
    /plays the other language's film/,
  );
  // The switch may lead to the English page.
  assert.equal(
    problems((pages) => {
      pages[1].body = '<a class="lang-option" href="/x/?lang=en">EN</a>';
      return pages;
    }),
    "",
  );
});

test("the language check reports a pass when run through a symlinked path", () => {
  const dir = mkdtempSync(join(tmpdir(), "pal-languages-"));
  const out = join(dir, "out");
  mkdirSync(join(out, "only"), { recursive: true });
  writeFileSync(
    join(out, "only", "index.html"),
    `<html lang="en"><head><link rel="canonical" href="${ORIGIN}/only/"/></head>`,
  );
  writeFileSync(
    join(out, "sitemap.xml"),
    `<url><loc>${ORIGIN}/only/</loc></url>`,
  );
  const link = join(dir, "verify-languages.mjs");
  symlinkSync(
    fileURLToPath(new URL("../scripts/verify-languages.mjs", import.meta.url)),
    link,
  );
  // The real page table is not built in this small export, so the PAL rules fail; the shared rules ran.
  assert.throws(
    () =>
      execFileSync(process.execPath, [link, out], {
        encoding: "utf8",
        stdio: "pipe",
      }),
    /is not built/,
  );
});

test("the built site: 16 German pages with lang, alternates, switch and llms.txt", () => {
  assert.ok(existsSync(join(OUT, "de", "index.html")), "run the build first");
  const llms = readFileSync(join(OUT, "llms.txt"), "utf8");
  const seo = JSON.parse(
    readFileSync(
      fileURLToPath(new URL("../content/de/seo.json", import.meta.url)),
      "utf8",
    ),
  );
  assert.ok(llms.includes(germanSection(seo).trim()));
  const sitemap = readFileSync(join(OUT, "sitemap.xml"), "utf8");
  for (const page of PAGES) {
    const file = join(OUT, page.addressDe, "index.html");
    const html = readFileSync(file, "utf8");
    assert.match(html, /^<!DOCTYPE html><html lang="de"/, page.addressDe);
    assert.ok(
      html.includes(
        `<link rel="canonical" href="${ORIGIN}${page.addressDe}"/>`,
      ),
    );
    assert.ok(html.includes('<meta property="og:locale" content="de_DE"/>'));
    assert.ok(html.includes(`href="${page.address}?lang=en"`), page.id);
    assert.ok(html.includes(GERMAN_PAGE_SCRIPT), page.id);
    assert.ok(!/\{agenc/.test(html), page.id);
    assert.ok(sitemap.includes(`<loc>${ORIGIN}${page.addressDe}</loc>`));
    const english = readFileSync(join(OUT, page.address, "index.html"), "utf8");
    assert.match(english, /^<!DOCTYPE html><html lang="en"/);
    assert.ok(english.includes(languageRedirectScript(page.id)), page.id);
  }
});
