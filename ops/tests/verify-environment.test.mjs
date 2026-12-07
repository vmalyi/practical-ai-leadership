import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { COMMAND_CHECK_IDS } from "../scripts/release-contract.mjs";
import { makeFetcher, readSiteFacts, robotsDisallowsAll, runChecks, STAGE_ORIGIN } from "../scripts/verify_environment.mjs";
import { OPS } from "./helpers.mjs";
import { homeH1, pages, run, startSite } from "./site-fixture.mjs";

const SCRIPT = join(OPS, "scripts/verify_environment.mjs");
const SHA = "a".repeat(40);

function scratch(record = {}) {
  const dir = mkdtempSync(join(tmpdir(), "pal-verify-"));
  const attempt = join(dir, "release-attempt.json");
  writeFileSync(attempt, JSON.stringify({ environment: "staging", commit: SHA, attempt_id: "att-1", identity_status: "RECORDED_FROM_CLOUDFLARE_READ", ...record }));
  return { dir, attempt, out: join(dir, "out") };
}
async function verify(site, extra = {}, { record, env = {} } = {}) {
  const s = scratch(record);
  const result = await run("node", [SCRIPT, "staging", s.attempt, "--base-url", site.url, "--out-dir", s.out, ...(extra.args ?? [])], {
    env: { ...process.env, CF_ACCESS_CLIENT_ID: "", CF_ACCESS_CLIENT_SECRET: "", ...env },
  }).then((r) => ({ code: 0, ...r }), (e) => ({ code: e.code, stdout: e.stdout, stderr: e.stderr }));
  const files = result.code === 2 ? [] : readdirSync(s.out);
  return { ...result, files, draft: files.length ? JSON.parse(readFileSync(join(s.out, files[0]), "utf8")) : null };
}
const statusOf = (draft, id) => draft.checks.find((check) => check.id === id).status;

test("the real site content lists 16 pages in 2 languages (32 addresses), 6 redirects and one IndexNow key", () => {
  const facts = readSiteFacts();
  assert.equal(facts.pages.length, 32);
  assert.equal(facts.pages.filter((page) => page.address.startsWith("/de/")).length, 16);
  assert.equal(facts.redirects.length, 6);
  assert.match(facts.indexNowKey, /^[0-9a-f]{32}$/);
});

test("a correct Stage site passes every command check and stops at AWAITING_MANUAL_EVIDENCE", async () => {
  const site = await startSite();
  try {
    const result = await verify(site);
    assert.equal(result.code, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).status, "AWAITING_MANUAL_EVIDENCE");
    assert.deepEqual(result.draft.checks.map(({ id }) => id), COMMAND_CHECK_IDS);
    for (const check of result.draft.checks) {
      assert.equal(check.status, "PASS", check.id);
      assert.ok(check.observations.length > 0);
    }
    assert.equal(result.draft.commit, SHA);
    assert.equal(result.draft.attempt_id, "att-1");
    assert.equal(result.draft.base_url, site.url);
    assert.equal(result.draft.page_count, 32);
    assert.equal(result.draft.stage_pass, null);
  } finally {
    await site.close();
  }
});

const DEFECTS = [
  ["pages-200-html", "a page answers 500", (path, a) => (path === "/about/" ? { ...a, status: 500 } : a)],
  ["pages-200-html", "a page is not html", (path, a) => (path === "/about/" ? { ...a, type: "text/plain" } : a)],
  ["missing-path-404", "a missing path answers 200", (path, a) => (path.startsWith("/no-such-page") ? { ...a, status: 200 } : a)],
  ["redirects-301", "a redirect answers 302", (path, a) => (path === "/de/imprint" ? { ...a, status: 302 } : a)],
  ["redirects-301", "a redirect has the wrong target", (path, a) => (path === "/en/" ? { ...a, headers: { location: "/about/" } } : a)],
  ["home-200-new-h1", "the home h1 is old", (path, a) => (path === "/" ? { ...a, body: a.body.replace(homeH1, "Old home") } : a)],
  ["no-hash-links", "a page links to #", (path, a) => (path === "/privacy/" ? { ...a, body: a.body.replace("#main", "#") } : a)],
  ["canonical-and-sitemap", "a canonical is wrong", (path, a) => (path === "/about/" ? { ...a, body: a.body.replace('href="https://practical-ai-leadership.com/about/"', 'href="https://example.org/about/"') } : a)],
  ["canonical-and-sitemap", "the sitemap lacks a page", (path, a) => (path === "/sitemap.xml" ? { ...a, body: a.body.replace("<url><loc>https://practical-ai-leadership.com/about/</loc></url>", "") } : a)],
  ["seo-files-200", "llms.txt is missing", (path, a) => (path === "/llms.txt" ? { ...a, status: 404 } : a)],
  ["structured-data", "FAQ markup differs from the visible text", (path, a) => (path === "/" ? { ...a, body: a.body.replace("An <strong>answer</strong>", "Another <strong>answer</strong>") } : a)],
  ["indexing-header", "Stage lacks noindex", (path, a) => ({ ...a, headers: { "x-robots-tag": "all" } })],
  ["indexing-header", "Stage robots.txt disallows all", (path, a) => (path === "/robots.txt" ? { ...a, body: "User-agent: *\nDisallow: /\n" } : a)],
  ["indexing-header", "robots.txt without the Sitemap line", (path, a) => (path === "/robots.txt" ? { ...a, body: "User-agent: *\nAllow: /\n" } : a)],
  ["cloudflare-headers", "no cf-ray", (path, a) => ({ ...a, headers: { "cf-ray": "" } })],
  ["cloudflare-headers", "another server", (path, a) => ({ ...a, headers: { server: "GitHub.com" } })],
];
for (const [id, name, mutate] of DEFECTS)
  test(`${id} fails when ${name}`, async () => {
    const site = await startSite({ mutate });
    try {
      const result = await verify(site);
      assert.equal(result.code, 1, result.stderr);
      assert.equal(result.draft.verdict, "FAIL");
      assert.equal(statusOf(result.draft, id), "FAIL");
      assert.equal(JSON.parse(result.stdout).status, "FAIL");
    } finally {
      await site.close();
    }
  });

test("production check: noindex on production fails, no noindex passes", async () => {
  const facts = readSiteFacts();
  const ld = await import(join(OPS, "../site/tests/support/ld-html.mjs"));
  for (const [environment, expected] of [["production", "PASS"], ["staging", "FAIL"]]) {
    const site = await startSite({ environment: "production" });
    try {
      const checks = await runChecks({ environment, facts, fetchPath: makeFetcher({ baseUrl: site.url }), ldHtml: ld });
      assert.equal(checks.find(({ id }) => id === "indexing-header").status, expected, environment);
    } finally {
      await site.close();
    }
  }
});

test("production check: a robots.txt that disallows all fails production", async () => {
  const facts = readSiteFacts();
  const ld = await import(join(OPS, "../site/tests/support/ld-html.mjs"));
  const site = await startSite({ environment: "production", mutate: (path, a) => (path === "/robots.txt" ? { ...a, body: "User-agent: *\nDisallow: /\n" } : a) });
  try {
    const checks = await runChecks({ environment: "production", facts, fetchPath: makeFetcher({ baseUrl: site.url }), ldHtml: ld });
    assert.equal(checks.find(({ id }) => id === "indexing-header").status, "FAIL");
  } finally {
    await site.close();
  }
});

test("robotsDisallowsAll reads the group for all crawlers", () => {
  assert.equal(robotsDisallowsAll("User-agent: *\nDisallow: /\n"), true);
  assert.equal(robotsDisallowsAll("User-agent: *\nAllow: /\nSitemap: https://x/s.xml\n"), false);
  assert.equal(robotsDisallowsAll("User-agent: *\nDisallow: /private/\n"), false);
  assert.equal(robotsDisallowsAll("User-agent: Bot\nDisallow: /\nUser-agent: *\nAllow: /\n"), false);
  assert.equal(robotsDisallowsAll(""), false);
});

test("the Access login in place of the site is BLOCKED, not a site failure", async () => {
  const site = await startSite({ mutate: (path, a) => ({ ...a, status: 302, headers: { location: "https://pal.cloudflareaccess.com/login" } }) });
  try {
    const result = await verify(site);
    assert.equal(result.code, 3);
    assert.equal(result.draft.verdict, "BLOCKED");
    assert.ok(result.draft.checks.every(({ status }) => status === "BLOCKED"));
  } finally {
    await site.close();
  }
});

test("an unreachable host gives a FAIL draft, not a pass", async () => {
  const result = await verify({ url: "http://127.0.0.1:1" });
  assert.equal(result.code, 1);
  assert.ok(result.draft.checks.every(({ status }) => status === "FAIL"));
});

test("the Access secret never reaches a local server or production, and goes to the exact Stage origin", async () => {
  const site = await startSite();
  try {
    const result = await verify(site, {}, { env: { CF_ACCESS_CLIENT_ID: "id-secret", CF_ACCESS_CLIENT_SECRET: "secret-value" } });
    assert.equal(result.code, 0, result.stderr);
    assert.ok(site.seen.length > 20);
    for (const headers of site.seen) {
      assert.equal(headers["cf-access-client-id"], undefined);
      assert.equal(headers["cf-access-client-secret"], undefined);
    }
    assert.ok(!JSON.stringify(result.draft).includes("secret-value"));
  } finally {
    await site.close();
  }
  const calls = [];
  const env = { CF_ACCESS_CLIENT_ID: "id-secret", CF_ACCESS_CLIENT_SECRET: "secret-value" };
  const fake = async (url, options) => (calls.push({ url: String(url), headers: options.headers }), { status: 200, headers: new Headers(), text: async () => "" });
  await makeFetcher({ baseUrl: STAGE_ORIGIN, env, fetchImpl: fake })("/");
  await makeFetcher({ baseUrl: "https://practical-ai-leadership.com", env, fetchImpl: fake })("/");
  await makeFetcher({ baseUrl: "https://staging.practical-ai-leadership.com.evil.example", env, fetchImpl: fake })("/");
  assert.equal(calls[0].headers["CF-Access-Client-Id"], "id-secret");
  assert.deepEqual(calls[1].headers, {});
  assert.deepEqual(calls[2].headers, {});
});

test("refusals leave no draft: production without a Stage PASS, wrong environment, no identity", async () => {
  const site = await startSite();
  try {
    const s = scratch({ environment: "production" });
    const args = (dir, environment, attempt) => [SCRIPT, environment, attempt, "--base-url", site.url, "--out-dir", join(dir, "out")];
    for (const [environment, record] of [["production", { environment: "production" }], ["staging", { environment: "production" }], ["staging", { identity_status: "PENDING_CLOUDFLARE_READ" }]]) {
      const r = scratch(record);
      const failed = await run("node", args(r.dir, environment, r.attempt)).then(() => null, (e) => e);
      assert.equal(failed.code, 2, failed.stderr);
      assert.throws(() => readdirSync(join(r.dir, "out")));
    }
    assert.ok(s.dir);
  } finally {
    await site.close();
  }
});

test("empty input sets are errors: no pages, no redirects, no key", () => {
  const dir = mkdtempSync(join(tmpdir(), "pal-site-"));
  for (const sub of ["content", "public"]) mkdirSync(join(dir, sub));
  writeFileSync(join(dir, "content/pages.json"), JSON.stringify({ pages: [] }));
  writeFileSync(join(dir, "content/home.json"), JSON.stringify({ hero: { h1: "x" } }));
  writeFileSync(join(dir, "public/_redirects"), "");
  assert.throws(() => readSiteFacts(dir), /exactly 16 pages/);
  assert.throws(() => readSiteFacts(join(dir, "missing")));
  assert.equal(pages.length, 32);
});
