#!/usr/bin/env node
// Live command verifier for one environment (the command part of the live verification, section 2 of the skill).
//
//   node verify_environment.mjs <staging|production> <attempt record> [--stage-pass <manifest> <sha256>]
//                               [--base-url <url>] [--out-dir <dir>]
//
// It reads pages, redirects and SEO files over HTTP, checks them against the site's own content files, and writes a
// closed command draft under ops/releases/<environment>-verification/<attempt id>/. It never claims browser or
// analytics proof: when every command check passes the verdict is AWAITING_MANUAL_EVIDENCE.
//
// Exit codes: 0 AWAITING_MANUAL_EVIDENCE, 1 FAIL, 2 refused arguments (no draft), 3 BLOCKED (a Cloudflare Access login answers).
// Stage has no login since 2026-12-06. If CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET are set, they go only to
// https://staging.practical-ai-leadership.com; Stage checks need neither.
// --base-url exists for tests against a local server; the draft records it and release-evidence.mjs refuses a draft
// whose base URL is not the environment's own host.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { evidenceSha256 } from "./cloudflare-evidence.mjs";
import {
  COMMAND_CHECK_IDS,
  ENVIRONMENTS,
  OPS_DIR,
  PRODUCTION_ORIGIN,
  REPO_ROOT,
  TARGETS,
  isDigest,
  isFullSha,
} from "./release-contract.mjs";
import { validateManifest } from "./stage-pass-manifest.mjs";

export const STAGE_ORIGIN = `https://${TARGETS.staging.host}`;
// 16 pages in content/pages.json, each built in English and German (P1-WP-12): 32 addresses to check.
const PAGE_COUNT = 16;
const REDIRECT_COUNT = 6;
const SITE = join(REPO_ROOT, "site");
const FETCH_TIMEOUT_MS = 20_000;

export const releaseOrigin = (environment) => (environment === "production" ? PRODUCTION_ORIGIN : STAGE_ORIGIN);

// ---- site facts (read from the site's own files, so the verifier cannot drift from the site) ----

// Every page in both languages: the English entries as they are, then a German entry per page with its German address
// and breadcrumb. `enAddress` keeps the English address, so a rule that reads it (which pages carry an FAQ) holds for
// both copies of a page.
export function withGermanPages(pages) {
  const english = pages.map((page) => ({ ...page, locale: "en", enAddress: page.address }));
  const german = pages.map((page) => {
    if (!page.addressDe || !Array.isArray(page.breadcrumbDe))
      throw new Error(`site/content/pages.json: page "${page.id}" has no German address or breadcrumb`);
    return { ...page, locale: "de", enAddress: page.address, address: page.addressDe, breadcrumb: page.breadcrumbDe };
  });
  return [...english, ...german];
}

export function readSiteFacts(siteDir = SITE) {
  const pages = JSON.parse(readFileSync(join(siteDir, "content/pages.json"), "utf8")).pages;
  if (!Array.isArray(pages) || pages.length !== PAGE_COUNT)
    throw new Error(`site/content/pages.json must list exactly ${PAGE_COUNT} pages, found ${pages?.length}`);
  const homeH1 = JSON.parse(readFileSync(join(siteDir, "content/home.json"), "utf8")).hero?.h1;
  if (!homeH1) throw new Error("site/content/home.json has no hero.h1");
  const redirects = readFileSync(join(siteDir, "public/_redirects"), "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const [from, to, status] = line.split(/\s+/);
      return { from, to, status: Number(status) };
    });
  if (redirects.length !== REDIRECT_COUNT || redirects.some(({ to, status }) => !to || status !== 301))
    throw new Error(`site/public/_redirects must hold exactly ${REDIRECT_COUNT} 301 rules`);
  const keyFiles = readdirSync(join(siteDir, "public")).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  if (keyFiles.length !== 1) throw new Error("site/public must hold exactly one IndexNow key file");
  const indexNowKey = keyFiles[0].replace(/\.txt$/, "");
  if (readFileSync(join(siteDir, "public", keyFiles[0]), "utf8").trim() !== indexNowKey)
    throw new Error("the IndexNow key file does not contain its own name");
  return { pages: withGermanPages(pages), homeH1, redirects, indexNowKey };
}

// ---- HTTP ----

export function makeFetcher({ baseUrl, env = process.env, fetchImpl = globalThis.fetch }) {
  const origin = new URL(baseUrl).origin;
  const headers = {};
  // Optional Access headers (only if both variables are set), only for the exact Stage origin, never for a local server or production.
  if (origin === STAGE_ORIGIN && env.CF_ACCESS_CLIENT_ID && env.CF_ACCESS_CLIENT_SECRET) {
    headers["CF-Access-Client-Id"] = env.CF_ACCESS_CLIENT_ID;
    headers["CF-Access-Client-Secret"] = env.CF_ACCESS_CLIENT_SECRET;
  }
  return async (path) => {
    const url = new URL(path, baseUrl);
    const sent = url.origin === origin ? headers : {};
    const response = await fetchImpl(url, { redirect: "manual", headers: sent, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    return {
      url: url.href,
      status: response.status,
      headers: Object.fromEntries([...response.headers].map(([key, value]) => [key.toLowerCase(), value])),
      body: await response.text(),
    };
  };
}

const looksLikeAccessLogin = (response) =>
  /cloudflareaccess\.com/i.test(response.headers.location ?? "") ||
  (response.status === 403 && /cloudflare access|cf-access/i.test(response.body));

// ---- checks ----

const text = (html) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code) => {
      if (code[0] === "#") {
        const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(point) ? String.fromCodePoint(point) : whole;
      }
      return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " }[code.toLowerCase()] ?? whole;
    })
    .replace(/\s+/g, " ")
    .trim();

const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"))?.slice(1).find((v) => v !== undefined);
const canonicalUrls = (html) =>
  [...html.matchAll(/<link\b[^>]*>/gi)]
    .filter(([tag]) => attribute(tag, "rel")?.toLowerCase() === "canonical")
    .map(([tag]) => attribute(tag, "href"));
const sitemapLocs = (xml) => [...xml.matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)].map((match) => match[1]);
const isFaqPage = (page) => {
  const en = page.enAddress ?? page.address;
  return page.id === "home" || (en.startsWith("/challenges/") && en !== "/challenges/");
};

// True when the group for "User-agent: *" holds "Disallow: /" (the whole site).
export function robotsDisallowsAll(body) {
  let star = false;
  let inGroupHead = false;
  for (const raw of body.split("\n")) {
    const line = raw.replace(/#.*/, "").trim();
    const match = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    if (key === "user-agent") {
      if (!inGroupHead) star = false;
      inGroupHead = true;
      if (match[2].trim() === "*") star = true;
    } else {
      inGroupHead = false;
      if (star && key === "disallow" && match[2].trim() === "/") return true;
    }
  }
  return false;
}

const ok = (id, observations) => ({ id, status: "PASS", observations });
const verdictOf = (id, problems, observations) => (problems.length ? { id, status: "FAIL", observations: problems } : ok(id, observations));

export async function runChecks({ environment, facts, fetchPath, ldHtml }) {
  const { pages, homeH1, redirects, indexNowKey } = facts;
  const got = new Map();
  for (const page of pages) got.set(page.address, await fetchPath(page.address));
  const results = [];
  const check = async (id, body) => {
    try {
      results.push(await body());
    } catch (error) {
      results.push({ id, status: "FAIL", observations: [`check could not run: ${error.message}`] });
    }
  };

  await check("pages-200-html", () => {
    const problems = [];
    const seen = [];
    for (const page of pages) {
      const response = got.get(page.address);
      const type = response.headers["content-type"] ?? "";
      if (response.status !== 200 || !type.toLowerCase().startsWith("text/html"))
        problems.push(`${page.address}: status ${response.status}, content-type "${type}"`);
      else seen.push(`${page.address}: 200 ${type}`);
    }
    return verdictOf("pages-200-html", problems, [`${pages.length} addresses answer 200 text/html`, ...seen]);
  });

  await check("missing-path-404", async () => {
    const path = `/no-such-page-${Date.now().toString(36)}/`;
    const response = await fetchPath(path);
    return verdictOf(
      "missing-path-404",
      response.status === 404 ? [] : [`${path}: status ${response.status}, expected 404`],
      [`${path}: 404`],
    );
  });

  await check("redirects-301", async () => {
    const problems = [];
    for (const rule of redirects) {
      const response = await fetchPath(rule.from);
      const location = response.headers.location ? new URL(response.headers.location, response.url) : null;
      const expected = new URL(rule.to, response.url);
      if (response.status !== 301 || !location || location.origin !== expected.origin || location.pathname !== expected.pathname)
        problems.push(`${rule.from}: status ${response.status}, location "${response.headers.location ?? ""}", expected 301 to ${rule.to}`);
    }
    return verdictOf("redirects-301", problems, redirects.map(({ from, to }) => `${from} -> 301 ${to}`));
  });

  await check("home-200-new-h1", () => {
    const home = got.get("/");
    const h1s = [...home.body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((match) => text(match[1]));
    const expected = text(homeH1);
    const problems = [];
    if (home.status !== 200) problems.push(`/: status ${home.status}`);
    if (h1s.length !== 1 || h1s[0] !== expected) problems.push(`/: h1 is ${JSON.stringify(h1s)}, expected one h1 ${JSON.stringify(expected)}`);
    return verdictOf("home-200-new-h1", problems, [`/: 200 with h1 "${expected}"`]);
  });

  await check("no-hash-links", () => {
    const problems = pages
      .filter((page) => /href\s*=\s*(?:"#"|'#')/i.test(got.get(page.address).body))
      .map((page) => `${page.address}: contains href="#"`);
    return verdictOf("no-hash-links", problems, [`no href="#" on ${pages.length} pages`]);
  });

  const sitemap = await fetchPath("/sitemap.xml");
  await check("canonical-and-sitemap", () => {
    const problems = [];
    const expected = pages.map((page) => `${PRODUCTION_ORIGIN}${page.address}`);
    for (const [index, page] of pages.entries()) {
      const found = canonicalUrls(got.get(page.address).body);
      if (found.length !== 1 || found[0] !== expected[index])
        problems.push(`${page.address}: canonical is ${JSON.stringify(found)}, expected ${expected[index]}`);
    }
    const locs = sitemapLocs(sitemap.body);
    if (sitemap.status !== 200) problems.push(`/sitemap.xml: status ${sitemap.status}`);
    if (locs.length === 0) problems.push("/sitemap.xml lists no addresses");
    for (const url of expected) if (!locs.includes(url)) problems.push(`sitemap lacks ${url}`);
    for (const url of locs) if (!expected.includes(url)) problems.push(`sitemap lists unknown address ${url}`);
    if (new Set(locs).size !== locs.length) problems.push("sitemap lists an address twice");
    return verdictOf("canonical-and-sitemap", problems, [`${pages.length} canonical URLs equal their production URL and sit in the sitemap`]);
  });

  await check("seo-files-200", async () => {
    const problems = [];
    const observations = [];
    for (const path of ["/robots.txt", "/sitemap.xml", "/llms.txt", `/${indexNowKey}.txt`]) {
      const response = path === "/sitemap.xml" ? sitemap : await fetchPath(path);
      if (response.status !== 200 || response.body.trim().length === 0)
        problems.push(`${path}: status ${response.status}${response.body.trim() ? "" : ", empty body"}`);
      else if (path.endsWith(`${indexNowKey}.txt`) && response.body.trim() !== indexNowKey)
        problems.push(`${path}: body is not the key`);
      else observations.push(`${path}: 200`);
    }
    return verdictOf("seo-files-200", problems, observations);
  });

  await check("structured-data", () => {
    const problems = [];
    for (const page of pages) {
      const found = ldHtml.checkPage(got.get(page.address).body, {
        expectFaq: isFaqPage(page),
        expectBreadcrumb: page.breadcrumb.length > 0,
      });
      for (const problem of found) problems.push(`${page.address}: ${problem.slice(0, 300)}`);
    }
    const faq = pages.filter(isFaqPage).length;
    return verdictOf("structured-data", problems, [
      `FAQPage on ${faq} pages (home and the challenge pages), BreadcrumbList on ${pages.filter((p) => p.breadcrumb.length).length} pages, each equal to the visible text`,
    ]);
  });

  await check("indexing-header", async () => {
    const problems = [];
    // robots.txt is one file for both environments (a per-environment file could leak to production): it must allow
    // crawling and name the production sitemap. Stage stays out of search through the noindex header only.
    const robots = await fetchPath("/robots.txt");
    if (robots.status !== 200) problems.push(`/robots.txt: status ${robots.status}`);
    if (robotsDisallowsAll(robots.body)) problems.push("/robots.txt: disallows all");
    if (!/^sitemap:\s*https:\/\/practical-ai-leadership\.com\/sitemap\.xml\s*$/im.test(robots.body))
      problems.push("/robots.txt: no Sitemap line for https://practical-ai-leadership.com/sitemap.xml");
    for (const page of pages) {
      const tag = got.get(page.address).headers["x-robots-tag"] ?? "";
      const noindex = /noindex/i.test(tag);
      if (environment === "staging" && !noindex) problems.push(`${page.address}: Stage lacks X-Robots-Tag noindex`);
      if (environment === "production" && noindex) problems.push(`${page.address}: production answers X-Robots-Tag "${tag}"`);
    }
    return verdictOf("indexing-header", problems, [
      environment === "staging"
        ? `noindex on all ${pages.length} pages; robots.txt allows crawling and names the sitemap`
        : `no noindex on any of ${pages.length} pages; robots.txt allows crawling and names the sitemap`,
    ]);
  });

  await check("cloudflare-headers", () => {
    const home = got.get("/");
    const problems = [];
    if ((home.headers.server ?? "").toLowerCase() !== "cloudflare") problems.push(`server header is "${home.headers.server ?? ""}", expected cloudflare`);
    if (!home.headers["cf-ray"]) problems.push("cf-ray header is missing");
    return verdictOf("cloudflare-headers", problems, [`/: server cloudflare, cf-ray ${home.headers["cf-ray"]}`]);
  });

  const order = new Map(COMMAND_CHECK_IDS.map((id, index) => [id, index]));
  return results.sort((a, b) => order.get(a.id) - order.get(b.id));
}

// ---- the draft ----

const reference = (path) => ({ path: resolve(path), sha256: evidenceSha256(readFileSync(path)) });
const stamp = (iso) => iso.replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");

export async function verifyEnvironment({
  environment,
  attemptRecordPath,
  stagePass,
  baseUrl,
  outDir,
  env = process.env,
  fetchImpl,
  now = () => new Date(),
}) {
  if (!ENVIRONMENTS.includes(environment)) throw new Error("environment must be staging or production");
  const record = JSON.parse(readFileSync(attemptRecordPath, "utf8"));
  if (record.environment !== environment) throw new Error(`the attempt record is for ${record.environment}, not ${environment}`);
  if (!isFullSha(record.commit)) throw new Error("the attempt record has no full commit SHA");
  if (record.identity_status !== "RECORDED_FROM_CLOUDFLARE_READ")
    throw new Error("the Cloudflare identity of this attempt is not recorded yet");
  let stageReference = null;
  if (environment === "production") {
    if (!stagePass?.manifest || !isDigest(stagePass.sha256)) throw new Error("production needs --stage-pass <manifest> <sha256>");
    const bytes = readFileSync(stagePass.manifest);
    if (evidenceSha256(bytes) !== stagePass.sha256) throw new Error("the Stage PASS manifest digest is wrong");
    validateManifest(JSON.parse(bytes), { expectedCommit: record.commit });
    stageReference = reference(stagePass.manifest);
  } else if (stagePass) throw new Error("a Stage verification takes no Stage PASS manifest");

  const releaseBase = releaseOrigin(environment);
  const base = baseUrl ?? releaseBase;
  const facts = readSiteFacts();
  const ldHtml = await import(pathToFileURL(join(SITE, "tests/support/ld-html.mjs")).href);
  const fetchPath = makeFetcher({ baseUrl: base, env, fetchImpl });
  const generatedAt = now().toISOString();

  let checks;
  let verdict;
  const probe = await fetchPath("/").catch((error) => ({ error }));
  if (probe.error) {
    checks = COMMAND_CHECK_IDS.map((id) => ({ id, status: "FAIL", observations: [`${base} did not answer: ${probe.error.message}`] }));
    verdict = "FAIL";
  } else if (looksLikeAccessLogin(probe)) {
    const why = env.CF_ACCESS_CLIENT_ID && env.CF_ACCESS_CLIENT_SECRET ? "the Access headers were refused" : "an Access application still protects this host (Stage has had none since 2026-12-06)";
    checks = COMMAND_CHECK_IDS.map((id) => ({ id, status: "BLOCKED", observations: [`Cloudflare Access login answered instead of the site: ${why}`] }));
    verdict = "BLOCKED";
  } else {
    checks = await runChecks({ environment, facts, fetchPath, ldHtml });
    verdict = checks.every(({ status }) => status === "PASS") ? "AWAITING_MANUAL_EVIDENCE" : "FAIL";
  }

  const directory = outDir ?? join(OPS_DIR, "releases", `${environment}-verification`, record.attempt_id);
  mkdirSync(directory, { recursive: true });
  const draftPath = join(directory, `command-draft-${stamp(generatedAt)}.json`);
  const draft = {
    schema_version: 1,
    kind: "command_draft",
    environment,
    commit: record.commit,
    attempt_id: record.attempt_id,
    attempt_record: reference(attemptRecordPath),
    stage_pass: stageReference,
    base_url: base,
    generated_at: generatedAt,
    page_count: facts.pages.length,
    checks,
    verdict,
  };
  writeFileSync(draftPath, `${JSON.stringify(draft, null, 2)}\n`, { flag: "wx" });
  return { draft, draftPath };
}

function parseArgs(argv) {
  const [environment, attemptRecordPath, ...rest] = argv;
  const options = { environment, attemptRecordPath };
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] === "--stage-pass") {
      options.stagePass = { manifest: rest[i + 1], sha256: rest[i + 2] };
      i += 2;
    } else if (rest[i] === "--base-url") options.baseUrl = rest[++i];
    else if (rest[i] === "--out-dir") options.outDir = rest[++i];
    else throw new Error(`unknown argument ${rest[i]}`);
  }
  if (!environment || !attemptRecordPath)
    throw new Error("usage: verify_environment.mjs <staging|production> <attempt record> [--stage-pass <manifest> <sha256>] [--base-url <url>]");
  return options;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(dirname(new URL(import.meta.url).pathname), "verify_environment.mjs")) {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  try {
    const { draft, draftPath } = await verifyEnvironment(options);
    for (const check of draft.checks) console.error(`${check.status.padEnd(7)} ${check.id}${check.status === "PASS" ? "" : `: ${check.observations.join("; ")}`}`);
    console.log(JSON.stringify({ status: draft.verdict, draft: draftPath }));
    process.exit({ AWAITING_MANUAL_EVIDENCE: 0, FAIL: 1, BLOCKED: 3 }[draft.verdict]);
  } catch (error) {
    console.error(`verification refused: ${error.message}`);
    process.exit(2);
  }
}
