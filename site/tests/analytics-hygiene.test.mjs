import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const site = fileURLToPath(new URL("..", import.meta.url));

// The previous product name, built from two parts so that this file does not contain it either.
const OLD_NAME = new RegExp("sen" + "gi", "i");

function walk(directory) {
  const output = [];
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (["node_modules", ".next", "out", "test-results"].includes(name))
      continue;
    if (statSync(path).isDirectory()) output.push(...walk(path));
    else output.push(path);
  }
  return output;
}

test("the analytics code and data carry no trace of the form relay, identity or removed events", () => {
  const files = ["lib", "components", "analytics"]
    .flatMap((d) => walk(join(site, d)))
    .filter((f) => !f.endsWith("README.md"));
  assert.ok(
    files.length >= 14,
    "the scan found too few files (test is broken)",
  );
  const forbidden = [
    OLD_NAME,
    /form[-_]?relay/i,
    /formOrigin/,
    /FORM_ENDPOINT/,
    /\/consent\/accept/,
    /\/attribution\//,
    /\.identify\(/,
    /\$identify/,
    /rage_click/,
    /analytics_quality/,
    /analytics_consent_updated/,
    /imprint_opened/,
    /privacy_opened/,
    /blog_page_viewed/,
    /lead_magnet/,
    /longlist/i,
    /start_link/,
    /instrumentation-client/,
  ];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const pattern of forbidden)
      assert.doesNotMatch(text, pattern, `${relative(site, file)}: ${pattern}`);
  }
});

// Site-wide name rules (approved copy in content/ may name the product) live in repo-hygiene.test.mjs; this test
// covers the analytics files only.
test("the previous product name appears nowhere in the analytics code, data or tests (case-insensitive)", () => {
  const hits = [
    ...["lib", "components", "analytics"].flatMap((d) => walk(join(site, d))),
    ...walk(join(site, "tests")).filter((f) =>
      /analytics|traffic-type|link-tags|consent/.test(f),
    ),
  ].filter((f) => OLD_NAME.test(readFileSync(f, "utf8")));
  assert.deepEqual(
    hits.map((f) => relative(site, f)),
    [],
  );
});

test("a PostHog project token appears only in analytics/posthog-projects.json", () => {
  const token = new RegExp("ph" + "c_[A-Za-z0-9]{10,}");
  const hits = walk(site)
    .filter((f) => token.test(readFileSync(f, "utf8")))
    .map((f) => relative(site, f));
  assert.deepEqual(hits, ["analytics/posthog-projects.json"]);
});

test("posthog-projects.json is public project data only: ids, public tokens, no personal key", () => {
  const data = JSON.parse(
    readFileSync(join(site, "analytics/posthog-projects.json"), "utf8"),
  );
  assert.equal(data.host, "https://eu.i.posthog.com");
  assert.equal(data.ui_host, "https://eu.posthog.com");
  assert.deepEqual(
    data.projects.map((p) => p.deployment),
    ["staging", "production"],
  );
  const text = JSON.stringify(data);
  assert.doesNotMatch(text, new RegExp("ph" + "x_"));
  for (const project of data.projects)
    assert.ok(project.token === null || project.token.startsWith("ph" + "c_"));
});

test("the footer settings control is a button and the consent actions are buttons", () => {
  const button = readFileSync(
    join(site, "components/analytics-settings-button.tsx"),
    "utf8",
  );
  assert.match(
    button,
    /<button[\s\S]*data-analytics-control="analytics_settings"[\s\S]*type="button"/,
  );
  const consent = readFileSync(
    join(site, "components/analytics-consent.tsx"),
    "utf8",
  );
  assert.equal(
    [...consent.matchAll(/data-analytics-control="analytics_(accept|reject)"/g)]
      .length,
    2,
  );
});

test("the consent copy names practical-ai-leadership.com in English and German (P1-WP-12)", () => {
  const copy = readFileSync(
    join(site, "components/analytics-consent-copy.ts"),
    "utf8",
  );
  assert.match(copy, /practical-ai-leadership\.com/);
  const [english, german] = copy.split("export const CONSENT_COPY_DE");
  assert.ok(german, "no German consent copy");
  assert.doesNotMatch(english, /Datenschutz|Analyse/);
  for (const label of [
    "Analyse akzeptieren",
    "Analyse ablehnen",
    "Analyse-Einstellungen",
    "Optionale Analyse-Einstellungen",
  ])
    assert.ok(german.includes(label), label);
  for (const label of [
    "Accept analytics",
    "Reject analytics",
    "Analytics settings",
    "Optional analytics settings",
  ])
    assert.ok(copy.includes(label), label);
});
