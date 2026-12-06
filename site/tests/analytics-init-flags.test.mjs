import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const analytics = readFileSync(
  new URL("../lib/analytics.ts", import.meta.url),
  "utf8",
);
const sdkPath = new URL(
  "../node_modules/posthog-js/dist/module.full.no-external.js",
  import.meta.url,
);
const pinned = existsSync(sdkPath);

// The consent-critical init flags are kept from the earlier site's setup; a change must be deliberate.
const FLAGS = [
  "opt_out_capturing_by_default: true",
  'opt_out_capturing_persistence_type: "localStorage"',
  "ip: false",
  'person_profiles: "identified_only"',
  'persistence: "localStorage+cookie"',
  "before_send: sanitizePostHogEvent",
  'capture_pageview: "history_change"',
  "capture_pageleave: true",
  "capture_heatmaps: true",
  "disable_external_dependency_loading: true",
  "disable_surveys: true",
  "disable_web_experiments: true",
  "advanced_disable_feature_flags: true",
  "rageclick: false",
  "save_referrer: false",
  "save_campaign_params: false",
  'defaults: "2026-05-30"',
  "maskCapturedNetworkRequestFn",
  'css_selector_allowlist: ["[data-analytics-control]"]',
  'element_allowlist: ["a", "button"]',
  "web_vitals_attribution: false",
];

test("the consent-critical init flags are all present", () => {
  for (const flag of FLAGS) assert.ok(analytics.includes(flag), flag);
});

test("the SDK is not imported at module load, only after Accept", () => {
  assert.doesNotMatch(analytics, /^import (?!type)[^;]*posthog-js/m);
  assert.match(
    analytics,
    /clientPromise = import\("posthog-js\/dist\/module\.full\.no-external"\)/,
  );
});

test(
  "posthog-js 1.439.0 is the pinned SDK (needs node_modules)",
  {
    skip: pinned
      ? false
      : "site/node_modules is absent: run npm ci in site/ to check the pinned posthog-js 1.439.0",
  },
  () => {
    const version = JSON.parse(
      readFileSync(
        new URL("../node_modules/posthog-js/package.json", import.meta.url),
        "utf8",
      ),
    ).version;
    assert.equal(version, "1.439.0");
    const sdk = readFileSync(sdkPath, "utf8");
    // setPersonProperties captures a "$set" event with the person properties in the event's properties.
    assert.match(
      sdk,
      /this\.capture\("\$set",\{\$set:e\|\|\{\},\$set_once:t\|\|\{\}\}\)/,
    );
    assert.match(sdk, /\$search_engine=/);
  },
);
