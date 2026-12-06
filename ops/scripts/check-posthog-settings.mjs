#!/usr/bin/env node
// PostHog release-settings freshness guard: refuse a deploy when the saved settings read is missing or older than
// 24 hours. The file is PAL_POSTHOG_SETTINGS_FILE (default site/analytics/posthog-release-settings.json) and must hold
// an ISO "retrieved_at" timestamp. P1-WP-07 creates the file and its writer, or removes this guard on purpose.
// Usage: check-posthog-settings.mjs staging|production. Production refuses a missing, invalid or stale read. Stage
// only warns about a missing or stale read (Stage data does not count), but refuses an invalid file.
import { readFileSync } from "node:fs";

const environment = process.argv[2];
if (environment !== "staging" && environment !== "production") {
  console.error("usage: check-posthog-settings.mjs staging|production");
  process.exit(2);
}

// TEMPORARY (until 2026-12-08, Viktor 2026-12-06: "No analytics until 8 Dec"): production with analytics off on purpose
// has no PostHog project, so no settings read is needed. Only a production entry with a non-empty "analytics_off" field,
// no project id and no token counts; otherwise the freshness rule below applies unchanged.
function productionAnalyticsOff() {
  const projectsPath = process.env.PAL_POSTHOG_PROJECTS_FILE || "site/analytics/posthog-projects.json";
  let projects;
  try {
    projects = JSON.parse(readFileSync(projectsPath, "utf8"));
  } catch {
    return false;
  }
  const entry = projects?.projects?.find?.((p) => p?.deployment === "production");
  return (
    typeof entry?.analytics_off === "string" &&
    entry.analytics_off.trim() !== "" &&
    entry.project_id === null &&
    entry.token === null
  );
}
if (environment === "production" && productionAnalyticsOff()) {
  console.log("posthog release settings: analytics off on purpose (production); no settings read needed");
  process.exit(0);
}

const path = process.env.PAL_POSTHOG_SETTINGS_FILE || "site/analytics/posthog-release-settings.json";
try {
  let settings;
  try {
    settings = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT" && environment === "staging") {
      console.warn(`posthog release settings: WARNING ${path} does not exist yet (P1-WP-07); allowed on Stage only`);
      process.exit(0);
    }
    if (error.code === "ENOENT")
      throw new Error(`${path} does not exist; P1-WP-07 must create it (or remove this guard) before a release`);
    throw error;
  }
  const retrieved = Date.parse(settings?.retrieved_at);
  if (
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(String(settings?.retrieved_at)) ||
    !Number.isFinite(retrieved)
  )
    throw new Error(`${path} has no valid retrieved_at timestamp`);
  const age = Date.now() - retrieved;
  if (age > 24 * 60 * 60 * 1000 && environment === "staging") {
    console.warn(`posthog release settings: WARNING ${path} is older than 24 hours; allowed on Stage only`);
    process.exit(0);
  }
  if (age > 24 * 60 * 60 * 1000) throw new Error(`${path} is older than 24 hours; read the PostHog settings again`);
  if (age < -30000) throw new Error(`${path} is future-dated`);
  console.log("posthog release settings: fresh");
} catch (error) {
  console.error(`posthog release settings: ${error.message}`);
  process.exitCode = 1;
}
