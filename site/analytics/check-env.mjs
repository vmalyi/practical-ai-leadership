#!/usr/bin/env node
// Build-time check of the analytics variables. Usage: node analytics/check-env.mjs <staging|production|local>
// Prints one line per problem and exits 1; never prints a token (only its first 4 characters).
import { readFileSync } from "node:fs";

const DEPLOYMENTS = ["staging", "production", "local"];
const API_HOST = "https://eu.i.posthog.com";
const UI_HOST = "https://eu.posthog.com";
const SITE_DOMAIN = "practical-ai-leadership.com";

function isLoopbackHostname(hostname) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".localhost")
  );
}

// Mirrors isAllowedApiHost in lib/analytics-config.ts (a test checks that both agree).
export function isAllowedApiHost(apiHost, deployment) {
  let url;
  try {
    url = new URL(apiHost);
  } catch {
    return false;
  }
  if (url.origin !== apiHost) return false;
  if (deployment === "local" && isLoopbackHostname(url.hostname)) return true;
  if (url.protocol !== "https:") return false;
  return (
    url.hostname === new URL(API_HOST).hostname ||
    url.hostname.endsWith(`.${SITE_DOMAIN}`)
  );
}

// TEMPORARY (until 2026-12-08, Viktor 2026-12-06: "No analytics until 8 Dec"): a deployment may build with analytics
// off on purpose. This holds only when its entry has a non-empty "analytics_off" field and no project id and no token;
// the build then sets no PostHog variable at all. Without the field a null token still fails.
export function analyticsOffOnPurpose(projects, target) {
  const entry = projects.projects.find((p) => p.deployment === target);
  return Boolean(
    entry &&
    typeof entry.analytics_off === "string" &&
    entry.analytics_off.trim() !== "" &&
    entry.project_id === null &&
    entry.token === null,
  );
}

const mask = (token) => `${token.slice(0, 4)}…`;

export function checkEnv(target, env, projects) {
  const problems = [];
  if (!DEPLOYMENTS.includes(target)) {
    return [
      `unknown deployment argument "${target}" (use staging, production or local)`,
    ];
  }
  if (target !== "local" && analyticsOffOnPurpose(projects, target)) {
    const stray = [
      "NEXT_PUBLIC_PAL_POSTHOG_TOKEN",
      "NEXT_PUBLIC_PAL_POSTHOG_HOST",
      "NEXT_PUBLIC_PAL_POSTHOG_UI_HOST",
    ].filter((name) => env[name]);
    for (const name of stray)
      problems.push(
        `${name} is set but ${target} analytics are off on purpose`,
      );
    if (!env.NEXT_PUBLIC_PAL_DEPLOYMENT)
      problems.push("NEXT_PUBLIC_PAL_DEPLOYMENT is missing");
    else if (env.NEXT_PUBLIC_PAL_DEPLOYMENT !== target)
      problems.push(
        `NEXT_PUBLIC_PAL_DEPLOYMENT is "${env.NEXT_PUBLIC_PAL_DEPLOYMENT}" but the build target is "${target}"`,
      );
    return problems;
  }
  const names = [
    "NEXT_PUBLIC_PAL_DEPLOYMENT",
    "NEXT_PUBLIC_PAL_POSTHOG_TOKEN",
    "NEXT_PUBLIC_PAL_POSTHOG_HOST",
    "NEXT_PUBLIC_PAL_POSTHOG_UI_HOST",
  ];
  for (const name of names) if (!env[name]) problems.push(`${name} is missing`);
  const deployment = env.NEXT_PUBLIC_PAL_DEPLOYMENT;
  const token = env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN;
  const host = env.NEXT_PUBLIC_PAL_POSTHOG_HOST;
  const uiHost = env.NEXT_PUBLIC_PAL_POSTHOG_UI_HOST;
  if (deployment && deployment !== target)
    problems.push(
      `NEXT_PUBLIC_PAL_DEPLOYMENT is "${deployment}" but the build target is "${target}"`,
    );
  if (token && target !== "local") {
    const tokens = Object.fromEntries(
      projects.projects.map((p) => [p.deployment, p.token]),
    );
    const expected = tokens[target];
    if (expected === null || expected === undefined) {
      problems.push(
        `no ${target} token in posthog-projects.json (${target === "production" ? "production analytics project not created yet" : "project missing"})`,
      );
    } else if (token !== expected) {
      problems.push(
        `NEXT_PUBLIC_PAL_POSTHOG_TOKEN (${mask(token)}) differs from the ${target} token in posthog-projects.json`,
      );
    }
    const other = target === "production" ? "staging" : "production";
    if (tokens[other] && token === tokens[other])
      problems.push(
        `NEXT_PUBLIC_PAL_POSTHOG_TOKEN (${mask(token)}) is the ${other} token; the ${target} build must not use it`,
      );
  }
  if (host && !isAllowedApiHost(host, target))
    problems.push(
      `NEXT_PUBLIC_PAL_POSTHOG_HOST must be ${API_HOST} or an https host under ${SITE_DOMAIN}`,
    );
  if (uiHost && uiHost !== UI_HOST)
    problems.push(`NEXT_PUBLIC_PAL_POSTHOG_UI_HOST must be ${UI_HOST}`);
  return problems;
}

if (process.argv[1]?.endsWith("check-env.mjs")) {
  const target = process.argv[2];
  const projects = JSON.parse(
    readFileSync(new URL("./posthog-projects.json", import.meta.url), "utf8"),
  );
  const problems = checkEnv(target, process.env, projects);
  if (problems.length) {
    for (const problem of problems)
      console.error(`analytics check: ${problem}`);
    process.exit(1);
  }
  console.log(
    target !== "local" && analyticsOffOnPurpose(projects, target)
      ? `analytics check: ok (${target}, analytics off on purpose)`
      : `analytics check: ok (${target})`,
  );
}
