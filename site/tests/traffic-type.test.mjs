import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// PostHog's traffic type reads only $raw_user_agent: an event without it is "Automation" (no_user_agent). Only
// $pageview carries it.
const analytics = readFileSync(
  new URL("../lib/analytics.ts", import.meta.url),
  "utf8",
);
const schemas = JSON.parse(
  readFileSync(
    new URL("../analytics/browser-event-schemas.json", import.meta.url),
    "utf8",
  ),
);

test("only $pageview may carry $raw_user_agent", () => {
  const carriers = schemas.events
    .filter((event) =>
      [...event.required_properties, ...event.optional_properties].includes(
        "$raw_user_agent",
      ),
    )
    .map((event) => event.event);
  assert.deepEqual(carriers, ["$pageview"]);
});

test("the SDK no longer strips the user agent", () => {
  const denylist = /property_denylist: \[([^\]]*)\]/.exec(analytics)?.[1];
  assert.ok(denylist);
  assert.doesNotMatch(denylist, /\$raw_user_agent/);
  assert.match(denylist, /"\$ip"/);
});

test("$raw_user_agent passes only as printable text up to the SDK's 1,000 characters", () => {
  assert.match(
    analytics,
    /if \(name === "\$raw_user_agent"\)\s*return boundedString\(value, 1000, \/\^\[\\x20-\\x7e\]\+\$\/\);/,
  );
});
