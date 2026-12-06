import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const site = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(join(site, path), "utf8");
const schemas = JSON.parse(read("analytics/browser-event-schemas.json"));

const SDK_EVENTS = [
  "$pageview",
  "$pageleave",
  "$web_vitals",
  "$autocapture",
  "$$heatmap",
  "$snapshot",
  // posthog-js sends setPersonProperties as a "$set" event; only the internal-traffic marker passes it.
  "$set",
];
const SESSION_ENTRY_PROPERTIES = [
  "$current_url",
  "$host",
  "$pathname",
  "$referrer",
  "$referring_domain",
  "utm_campaign",
  "utm_content",
  "utm_medium",
  "utm_source",
];

function sourceFiles(directory) {
  const output = [];
  for (const name of readdirSync(join(site, directory))) {
    const path = `${directory}/${name}`;
    if (statSync(join(site, path)).isDirectory()) continue;
    if (/\.(ts|tsx)$/.test(name)) output.push(path);
  }
  return output;
}

function typeUnionMembers() {
  const match = /export type NamedEvent =([^;]+);/.exec(
    read("lib/analytics-events.ts"),
  );
  assert.ok(match, "NamedEvent union not found");
  return [...match[1].matchAll(/"([a-z_]+)"/g)].map((m) => m[1]);
}

test("the schema file has the shape of its JSON schema, no wildcards and no repeats", () => {
  const shape = JSON.parse(read("analytics/browser-event-schemas.schema.json"));
  assert.deepEqual(Object.keys(schemas).sort(), [...shape.required].sort());
  assert.equal(schemas.sdk, shape.properties.sdk.const);
  assert.equal(schemas.defaults, shape.properties.defaults.const);
  const seen = new Set();
  for (const event of schemas.events) {
    assert.deepEqual(
      Object.keys(event).sort(),
      [...shape.properties.events.items.required].sort(),
    );
    assert.ok(
      shape.properties.events.items.properties.identity_mode.enum.includes(
        event.identity_mode,
      ),
    );
    assert.ok(
      Number.isInteger(event.max_bytes) &&
        event.max_bytes <= schemas.max_snapshot_request_bytes,
    );
    const properties = [
      ...event.required_properties,
      ...event.optional_properties,
    ];
    assert.equal(
      new Set(properties).size,
      properties.length,
      `${event.event} repeats a property`,
    );
    assert.ok(properties.every((p) => !p.includes("*")));
    assert.equal(seen.has(event.event), false);
    seen.add(event.event);
    if (!["$snapshot", "$$heatmap"].includes(event.event))
      for (const need of SESSION_ENTRY_PROPERTIES)
        assert.ok(properties.includes(need), `${event.event} lacks ${need}`);
  }
});

test("the TypeScript NamedEvent union equals the schema's named events, exactly", () => {
  const named = schemas.events
    .map((e) => e.event)
    .filter((e) => !SDK_EVENTS.includes(e));
  assert.deepEqual([...typeUnionMembers()].sort(), [...named].sort());
  assert.deepEqual([...named].sort(), [
    "analytics_settings_opened",
    "ask_ai_prompt_opened",
    "booking_link_opened",
    "demo_video_opened",
    "landing_cta_clicked",
  ]);
  const sdk = schemas.events
    .map((e) => e.event)
    .filter((e) => SDK_EVENTS.includes(e));
  assert.deepEqual([...sdk].sort(), [...SDK_EVENTS].sort());
});

test("no event of the removed earlier set is left anywhere in the schema", () => {
  const removed = [
    "$identify",
    "longlist",
    "blog_",
    "lead_magnet",
    "start_link",
    "rage_click",
    "analytics_consent_updated",
    "analytics_quality",
    "imprint_opened",
    "privacy_opened",
    "booking_completed",
    "first_",
    "utm_term",
    "$anon_distinct_id",
    "submission_id",
    "booking_id",
  ];
  const text = JSON.stringify(schemas);
  for (const word of removed) assert.equal(text.includes(word), false, word);
});

test("every capture call site sends only properties its event's schema allows", () => {
  const files = [...sourceFiles("lib"), ...sourceFiles("components")];
  const callPattern =
    /captureEvent\(\s*"([a-z_]+)"\s*(?:,\s*\{([^}]*)\})?\s*\)/g;
  let calls = 0;
  const seenEvents = new Set();
  for (const file of files) {
    for (const [, name, body = ""] of read(file).matchAll(callPattern)) {
      calls += 1;
      seenEvents.add(name);
      const schema = schemas.events.find((e) => e.event === name);
      assert.ok(schema, `${file}: ${name} is not in the schema`);
      const allowed = new Set([
        ...schema.required_properties,
        ...schema.optional_properties,
      ]);
      const keys = body
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => part.split(":")[0].trim());
      for (const key of keys)
        assert.ok(allowed.has(key), `${file}: ${name} sends ${key}`);
      for (const required of schema.required_properties.filter(
        (p) => p !== "deployment",
      ))
        assert.ok(
          keys.includes(required),
          `${file}: ${name} lacks ${required}`,
        );
    }
  }
  assert.ok(
    calls >= 5,
    "the call-site scan found too few calls (test is broken)",
  );
  assert.deepEqual([...seenEvents].sort(), [...typeUnionMembers()].sort());
});

test("no code path calls the SDK or the window event with an event name outside the schema", () => {
  const known = new Set(schemas.events.map((e) => e.event));
  for (const file of [...sourceFiles("lib"), ...sourceFiles("components")])
    for (const [, name] of read(file).matchAll(/capture\(\s*"([^"]+)"/g))
      assert.ok(known.has(name), `${file}: ${name}`);
});
