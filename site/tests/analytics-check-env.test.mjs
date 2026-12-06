import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import "./helpers/ts-alias.mjs";
import {
  analyticsOffOnPurpose,
  checkEnv,
  isAllowedApiHost,
} from "../analytics/check-env.mjs";

const script = new URL("../analytics/check-env.mjs", import.meta.url).pathname;
const projects = JSON.parse(
  readFileSync(
    new URL("../analytics/posthog-projects.json", import.meta.url),
    "utf8",
  ),
);
const stagingToken = projects.projects.find(
  (p) => p.deployment === "staging",
).token;
const FAKE_PROD = "ph" + "c_" + "x".repeat(40);

const good = (extra = {}) => ({
  NEXT_PUBLIC_PAL_DEPLOYMENT: "staging",
  NEXT_PUBLIC_PAL_POSTHOG_TOKEN: stagingToken,
  NEXT_PUBLIC_PAL_POSTHOG_HOST: "https://eu.i.posthog.com",
  NEXT_PUBLIC_PAL_POSTHOG_UI_HOST: "https://eu.posthog.com",
  ...extra,
});

function run(target, env) {
  const clean = { PATH: process.env.PATH };
  const result = spawnSync(process.execPath, [script, target], {
    env: { ...clean, ...env },
    encoding: "utf8",
  });
  return { ...result, output: `${result.stdout}${result.stderr}` };
}

function fails(target, env, pattern) {
  const result = run(target, env);
  assert.notEqual(result.status, 0, result.output);
  assert.match(result.output, pattern);
  assert.ok(
    !result.output.includes(stagingToken) && !result.output.includes(FAKE_PROD),
    "a token value was printed",
  );
  return result;
}

test("staging passes with the staging token", () => {
  const result = run("staging", good());
  assert.equal(result.status, 0, result.output);
});

test("local passes with any token and a staging-shaped setup", () => {
  const result = run("local", good({ NEXT_PUBLIC_PAL_DEPLOYMENT: "local" }));
  assert.equal(result.status, 0, result.output);
});

test("a proxy host under the site domain passes", () => {
  const result = run(
    "staging",
    good({
      NEXT_PUBLIC_PAL_POSTHOG_HOST: "https://ph.practical-ai-leadership.com",
    }),
  );
  assert.equal(result.status, 0, result.output);
});

for (const name of [
  "NEXT_PUBLIC_PAL_DEPLOYMENT",
  "NEXT_PUBLIC_PAL_POSTHOG_TOKEN",
  "NEXT_PUBLIC_PAL_POSTHOG_HOST",
  "NEXT_PUBLIC_PAL_POSTHOG_UI_HOST",
]) {
  test(`a missing ${name} fails`, () => {
    const env = good();
    delete env[name];
    fails("staging", env, new RegExp(`${name} is missing`));
  });
}

test("a deployment variable that differs from the argument fails", () => {
  fails(
    "staging",
    good({ NEXT_PUBLIC_PAL_DEPLOYMENT: "local" }),
    /build target/,
  );
});

test("a wrong staging token fails and prints only 4 characters", () => {
  const result = fails(
    "staging",
    good({ NEXT_PUBLIC_PAL_POSTHOG_TOKEN: FAKE_PROD }),
    /differs from the staging token/,
  );
  assert.ok(result.output.includes("ph" + "c_…"));
});

test("production fails while its token is null and analytics are not marked off", () => {
  const data = {
    ...projects,
    projects: [
      projects.projects[0],
      { deployment: "production", project_id: null, token: null },
    ],
  };
  const env = good({ NEXT_PUBLIC_PAL_DEPLOYMENT: "production" });
  assert.match(
    checkEnv("production", env, data).join("\n"),
    /production analytics project not created yet/,
  );
});

test("the staging token in a production build fails", () => {
  const data = {
    ...projects,
    projects: [
      projects.projects[0],
      { deployment: "production", project_id: 7, token: FAKE_PROD },
    ],
  };
  const env = good({ NEXT_PUBLIC_PAL_DEPLOYMENT: "production" });
  assert.match(
    checkEnv("production", env, data).join("\n"),
    /is the staging token/,
  );
});

test("a host that is not allowed fails", () => {
  for (const host of [
    "http://eu.i.posthog.com",
    "https://us.i.posthog.com",
    "https://evil.example.com",
    "https://eu.i.posthog.com/",
    "http://127.0.0.1:9",
  ])
    fails(
      "staging",
      good({ NEXT_PUBLIC_PAL_POSTHOG_HOST: host }),
      /POSTHOG_HOST must be/,
    );
});

test("a wrong UI host fails", () => {
  fails(
    "staging",
    good({ NEXT_PUBLIC_PAL_POSTHOG_UI_HOST: "https://us.posthog.com" }),
    /UI_HOST must be/,
  );
});

test("an unknown argument fails", () => {
  fails("prod", good(), /unknown deployment/);
});

test("check-env isAllowedApiHost agrees with lib/analytics-config.ts", async () => {
  const config = await import("../lib/analytics-config.ts");
  const hosts = [
    "https://eu.i.posthog.com",
    "http://eu.i.posthog.com",
    "https://us.i.posthog.com",
    "https://ph.practical-ai-leadership.com",
    "https://practical-ai-leadership.com",
    "https://evil-practical-ai-leadership.com",
    "https://x.practical-ai-leadership.com/path",
    "http://localhost:3000",
    "http://127.0.0.1:8788",
    "http://a.localhost",
    "not a url",
    "",
  ];
  for (const deployment of ["staging", "production", "local"])
    for (const host of hosts)
      assert.equal(
        isAllowedApiHost(host, deployment),
        config.isAllowedApiHost(host, deployment),
        `${deployment} ${host}`,
      );
});

// TEMPORARY (until 2026-12-08): analytics off on purpose, allowed only with the "analytics_off" field.
const stageEntry = projects.projects.find((p) => p.deployment === "staging");
const withProduction = (production) => ({
  ...projects,
  projects: [stageEntry, { deployment: "production", ...production }],
});
const REASON = "on purpose until the project exists; test";
const offEnv = { NEXT_PUBLIC_PAL_DEPLOYMENT: "production" };

test("production passes with no PostHog variable only when analytics_off is set and project and token are null", () => {
  const data = withProduction({
    project_id: null,
    token: null,
    analytics_off: REASON,
  });
  assert.equal(analyticsOffOnPurpose(data, "production"), true);
  assert.deepEqual(checkEnv("production", offEnv, data), []);
  const result = run("production", offEnv);
  assert.equal(
    result.status === 0,
    analyticsOffOnPurpose(projects, "production"),
  );
});

test("a null production token still fails without a non-empty analytics_off field", () => {
  for (const extra of [{}, { analytics_off: "" }, { analytics_off: true }]) {
    const data = withProduction({ project_id: null, token: null, ...extra });
    assert.equal(analyticsOffOnPurpose(data, "production"), false);
    assert.match(checkEnv("production", offEnv, data).join("\n"), /is missing/);
  }
});

test("analytics_off with a PostHog variable set, or with a token in the entry, fails", () => {
  const data = withProduction({
    project_id: null,
    token: null,
    analytics_off: REASON,
  });
  assert.match(
    checkEnv(
      "production",
      { ...offEnv, NEXT_PUBLIC_PAL_POSTHOG_TOKEN: FAKE_PROD },
      data,
    ).join("\n"),
    /off on purpose/,
  );
  const withToken = withProduction({
    project_id: 5,
    token: FAKE_PROD,
    analytics_off: REASON,
  });
  assert.equal(analyticsOffOnPurpose(withToken, "production"), false);
});

test("the staging build is not affected by production analytics_off", () => {
  const data = withProduction({
    project_id: null,
    token: null,
    analytics_off: REASON,
  });
  assert.deepEqual(checkEnv("staging", good(), data), []);
});
