import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { freshEnvironment, latestAttemptDir, writePreflight } from "./helpers.mjs";

const log = (f) => readFileSync(join(latestAttemptDir(f, "staging"), "site-deploy.log"), "utf8");

test("the build step runs the site headers script with the environment, after the build", () => {
  const f = freshEnvironment();
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(log(f), /headers staging/);
  assert.match(log(f), /build for staging: pass/);
});

test("a missing headers script stops the build with a clear error, no silent skip", () => {
  const f = freshEnvironment({ headersScript: false });
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  assert.equal(result.status, 1);
  assert.match(log(f), /missing site\/scripts\/prepare_environment_headers\.mjs/);
  assert.ok(!f.fakeCalls("site/cloudflare-deploy").includes("deploy"), "nothing was uploaded");
});

test("an empty build is refused before the upload", () => {
  const f = freshEnvironment({ emptyBuild: true });
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  assert.equal(result.status, 1);
  assert.match(log(f), /site\/out\/index\.html is missing/);
  assert.ok(!f.fakeCalls("site/cloudflare-deploy").includes("deploy"));
});

test("stray NEXT_PUBLIC variables from the caller's shell do not reach the build; the environment values do", () => {
  const f = freshEnvironment();
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging"), NEXT_PUBLIC_STRAY: "leak" });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const seen = readFileSync(join(f.worktree, "site/out/env.txt"), "utf8");
  assert.ok(!seen.includes("STRAY"), seen);
  assert.match(seen, /NEXT_PUBLIC_PAL_DEPLOYMENT=staging/);
  assert.match(seen, /NEXT_PUBLIC_PAL_SITE_ORIGIN=https:\/\/staging\.practical-ai-leadership\.com/);
});

test("the PostHog settings guard refuses a missing file in production", () => {
  const f = freshEnvironment();
  const result = f.deploy("production", {
    PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "production"),
    PAL_POSTHOG_SETTINGS_FILE: join(f.root, "does-not-exist.json"),
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /does not exist; P1-WP-07/);
  assert.ok(!existsSync(join(f.worktree, "ops/releases/deployment-attempts")));
});

test("the PostHog settings guard only warns about a missing file on Stage", () => {
  const f = freshEnvironment();
  const result = f.deploy("staging", {
    PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging"),
    PAL_POSTHOG_SETTINGS_FILE: join(f.root, "does-not-exist.json"),
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stderr, /WARNING .* does not exist yet \(P1-WP-07\); allowed on Stage only/);
});

test("the PostHog settings guard refuses a read older than 24 hours", () => {
  const f = freshEnvironment({ postHogFresh: false });
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /older than 24 hours/);
});

test("the PostHog settings guard refuses a file without a valid timestamp", () => {
  const f = freshEnvironment();
  writeFileSync(f.posthog, "{}");
  const result = f.deploy("staging", { PAL_CLOUDFLARE_PREFLIGHT: writePreflight(f, "staging") });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /valid retrieved_at/);
});

test("the guard defaults to ops/analytics/posthog-release-settings.json", () => {
  const source = readFileSync(new URL("../scripts/check-posthog-settings.mjs", import.meta.url), "utf8");
  assert.match(source, /process\.env\.PAL_POSTHOG_SETTINGS_FILE \|\| "ops\/analytics\/posthog-release-settings\.json"/);
  assert.ok(readdirSync(new URL("../scripts", import.meta.url)).includes("check-posthog-settings.mjs"));
});
