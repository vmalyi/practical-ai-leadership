#!/usr/bin/env node
// PostHog release-settings freshness guard: refuse a deploy when the saved settings read is missing or older than
// 24 hours. The file is PAL_POSTHOG_SETTINGS_FILE (default ops/analytics/posthog-release-settings.json) and must hold
// an ISO "retrieved_at" timestamp. P1-WP-07 creates the file and its writer, or removes this guard on purpose.
// Usage: check-posthog-settings.mjs staging|production. Until P1-WP-07 creates the file, a missing file only warns on
// Stage (so Stage can run before analytics exists) and refuses production. A file that exists must be valid and
// fresh in both environments.
import { readFileSync } from "node:fs";

const environment = process.argv[2];
if (environment !== "staging" && environment !== "production") {
  console.error("usage: check-posthog-settings.mjs staging|production");
  process.exit(2);
}

const path = process.env.PAL_POSTHOG_SETTINGS_FILE || "ops/analytics/posthog-release-settings.json";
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
  if (!Number.isFinite(retrieved) || new Date(retrieved).toISOString() !== settings.retrieved_at)
    throw new Error(`${path} has no valid retrieved_at timestamp`);
  const age = Date.now() - retrieved;
  if (age > 24 * 60 * 60 * 1000) throw new Error(`${path} is older than 24 hours; read the PostHog settings again`);
  if (age < -30000) throw new Error(`${path} is future-dated`);
  console.log("posthog release settings: fresh");
} catch (error) {
  console.error(`posthog release settings: ${error.message}`);
  process.exitCode = 1;
}
