import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import "./helpers/ts-alias.mjs";
import { installBrowser, storage } from "./helpers/browser-globals.mjs";

installBrowser({ pathname: "/challenges/candidate-outreach/" });
const analytics = await import("../lib/analytics.ts");
const events = await import("../lib/analytics-events.ts");

const read = (path) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schemas = read("../analytics/browser-event-schemas.json");
const fixture = read("./fixtures/posthog-js-1.439.0-before-send-events.json");
const ANON = "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b";

const sdkEvent = (name) => fixture.events.find((e) => e.event === name);

test("the fixture is from the pinned SDK and holds the events the site depends on", () => {
  assert.equal(fixture.sdk, "posthog-js==1.439.0");
  assert.equal(schemas.sdk, fixture.sdk);
  for (const name of ["$pageview", "$set", "booking_link_opened"])
    assert.ok(sdkEvent(name), name);
});

test("real SDK events leave the sanitizer with only schema properties, the PAL page and no raw URL", () => {
  for (const name of ["$pageview", "booking_link_opened"]) {
    const out = analytics.sanitizePostHogEvent(structuredClone(sdkEvent(name)));
    assert.ok(out, `${name} is dropped`);
    const schema = schemas.events.find((e) => e.event === name);
    const allowed = new Set([
      ...schema.required_properties,
      ...schema.optional_properties,
      ...schemas.transport_properties,
    ]);
    for (const key of Object.keys(out.properties))
      assert.ok(allowed.has(key), `${name}: ${key} is not in the schema`);
    assert.equal(out.properties.deployment, "staging");
    assert.equal(
      out.properties.$current_url,
      "https://staging.practical-ai-leadership.com/challenges/candidate-outreach/",
    );
    assert.equal(out.properties.$geoip_disable, true);
    // An ordinary visitor stays personless, whatever the SDK says, and never carries a $set.
    assert.equal(out.properties.$process_person_profile, false);
    assert.equal(Object.hasOwn(out.properties, "$set"), false);
    assert.doesNotMatch(JSON.stringify(out), /probe\.test/);
  }
});

test("$opt_in and unknown events never leave the sanitizer", () => {
  assert.equal(analytics.sanitizePostHogEvent(sdkEvent("$opt_in")), null);
  assert.equal(
    analytics.sanitizePostHogEvent({
      event: "unknown_event",
      properties: { distinct_id: ANON },
      timestamp: new Date(0),
      uuid: "u",
    }),
    null,
  );
});

test("an identifier that is not an anonymous PostHog id is dropped", () => {
  const event = structuredClone(sdkEvent("booking_link_opened"));
  event.properties.distinct_id = "person@example.com";
  assert.equal(analytics.sanitizePostHogEvent(event), null);
});

test("a booking click with a value outside the closed lists is dropped", () => {
  const event = structuredClone(sdkEvent("booking_link_opened"));
  event.properties.placement = "somewhere-else";
  assert.equal(analytics.sanitizePostHogEvent(event), null);
});

test("every property of every named event leaves the sanitizer or the event is dropped, with the location switch on", () => {
  const values = {
    assistant: "claude",
    deployment: "x",
    destination: "booking",
    film: "hero-film",
    placement: "hero",
    $elements: [
      { tag_name: "a", "attr__data-analytics-control": "hero_booking" },
    ],
    $event_type: "click",
    $heatmap_data: { u: [{ x: 1, y: 2, type: "click", target_fixed: false }] },
    $prev_pageview_duration: 3,
    $prev_pageview_pathname: "/",
    $set: { $internal_or_test_user: true },
    $session_id: "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5c",
    $window_id: "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5d",
    $snapshot_data: [{ type: 2, timestamp: 1, data: { node: { id: 1 } } }],
    $web_vitals_LCP_value: 1234,
  };
  for (const schema of schemas.events) {
    const properties = { distinct_id: ANON };
    for (const name of [...schema.required_properties, "$web_vitals_LCP_value"])
      if (Object.hasOwn(values, name)) properties[name] = values[name];
    const out = analytics.sanitizePostHogEvent({
      event: schema.event,
      properties,
      timestamp: new Date(0),
      uuid: "u",
    });
    assert.ok(out, `${schema.event} is dropped: the test event is not valid`);
    assert.equal(out.properties.$geoip_disable, true);
  }
});

test("$raw_user_agent passes only on $pageview and only as printable text", () => {
  const pageview = structuredClone(sdkEvent("$pageview"));
  assert.match(
    analytics.sanitizePostHogEvent(pageview).properties.$raw_user_agent,
    /^Mozilla/,
  );
  const binary = structuredClone(sdkEvent("$pageview"));
  binary.properties.$raw_user_agent = "Mozilla\u0000bad";
  assert.equal(
    analytics.sanitizePostHogEvent(binary).properties.$raw_user_agent,
    undefined,
  );
  const booking = structuredClone(sdkEvent("booking_link_opened"));
  assert.equal(
    analytics.sanitizePostHogEvent(booking).properties.$raw_user_agent,
    undefined,
  );
});

test("a browser marked as internal test traffic sends the marker and person processing on every event, from the first page view", () => {
  localStorage.setItem("pal-internal-traffic", "1");
  try {
    for (const name of ["$pageview", "booking_link_opened"]) {
      const event = structuredClone(sdkEvent(name));
      event.properties.$process_person_profile = false;
      const out = analytics.sanitizePostHogEvent(event);
      assert.ok(out, `${name} is dropped`);
      assert.equal(out.properties.$process_person_profile, true);
      assert.deepEqual(out.properties.$set, { $internal_or_test_user: true });
    }
  } finally {
    localStorage.removeItem("pal-internal-traffic");
  }
});

test("the internal-traffic $set passes, with the real SDK event, and carries nothing else in $set", () => {
  localStorage.setItem("pal-internal-traffic", "1");
  const out = analytics.sanitizePostHogEvent(structuredClone(sdkEvent("$set")));
  localStorage.removeItem("pal-internal-traffic");
  assert.ok(out);
  assert.deepEqual(out.properties.$set, { $internal_or_test_user: true });
  assert.equal(out.properties.$process_person_profile, true);
  // The SDK's raw top-level $set_once (first URL, referrer, campaign keys) is never forwarded.
  assert.equal(Object.hasOwn(out, "$set_once"), false);
  assert.equal(Object.hasOwn(out, "$set"), false);
  assert.doesNotMatch(JSON.stringify(out), /initial_|probe\.test|gclid/);
});

test("any other key in $set drops the event", () => {
  for (const extra of [
    { email: "a@b.de" },
    { $internal_or_test_user: false },
    { $internal_or_test_user: true, plan: "x" },
    { name: "x" },
    {},
  ]) {
    const event = structuredClone(sdkEvent("$set"));
    event.properties.$set = extra;
    assert.equal(
      analytics.sanitizePostHogEvent(event),
      null,
      JSON.stringify(extra),
    );
  }
  const topLevel = structuredClone(sdkEvent("$set"));
  topLevel.$set = { email: "a@b.de" };
  assert.equal(analytics.sanitizePostHogEvent(topLevel), null);
  // A $set on any other event never passes.
  const booking = structuredClone(sdkEvent("booking_link_opened"));
  booking.$set = { $internal_or_test_user: true };
  assert.equal(analytics.sanitizePostHogEvent(booking), null);
});

test("markInternalTraffic marks only a flagged browser, once, with no other property", () => {
  const calls = [];
  const posthog = { setPersonProperties: (set) => calls.push(set) };
  const store = storage();
  assert.equal(analytics.markInternalTraffic(posthog, store), false);
  store.setItem("pal-internal-traffic", "1");
  assert.equal(analytics.markInternalTraffic(posthog, store), true);
  assert.equal(analytics.markInternalTraffic(posthog, store), false);
  assert.deepEqual(calls, [{ $internal_or_test_user: true }]);
  assert.equal(store.getItem("pal-internal-traffic-sent"), "1");
  const other = storage();
  other.setItem("pal-internal-traffic", "yes");
  assert.equal(analytics.markInternalTraffic(posthog, other), false);
  assert.equal(calls.length, 1);
});

test("the autocapture URL allow-list matches exactly the 16 pages in both languages on the two hosts", () => {
  const paths = Object.keys(
    read("../analytics/acquisition-value-registry.json").route_map,
  ).filter((p) => p.startsWith("/"));
  assert.equal(paths.length, 32);
  const [remote, localPattern] = analytics.autocaptureUrlAllowlist(true);
  for (const host of [
    "https://practical-ai-leadership.com",
    "https://staging.practical-ai-leadership.com",
  ])
    for (const path of paths) assert.ok(remote.test(host + path), host + path);
  assert.ok(localPattern.test("http://127.0.0.1:8788/about/"));
  for (const bad of [
    "https://practical-ai-leadership.com/about",
    "https://practical-ai-leadership.com/blog/",
    "https://evil.example/about/",
    "https://practical-ai-leadership.com.evil.example/about/",
  ])
    assert.equal(remote.test(bad), false, bad);
  assert.equal(analytics.autocaptureUrlAllowlist(false).length, 1);
});

test("the fixed lists of assistants and film slugs, and the video event name", () => {
  assert.equal(events.FILM_SLUG.test("hero-film"), true);
  assert.equal(events.FILM_SLUG.test("Hero Film"), false);
  assert.equal(events.FILM_SLUG.test("a".repeat(65)), false);
  assert.deepEqual(
    [...events.ASK_AI_ASSISTANTS],
    ["chatgpt", "claude", "perplexity", "gemini"],
  );
  assert.equal(events.VIDEO_PLAY_EVENT, "pal:video-play");
});

test("before person processing is on, every page view says so with false", () => {
  const first = fixture.events.find((e) => e.event === "$pageview");
  assert.equal(first.properties.$process_person_profile, false);
  const out = analytics.sanitizePostHogEvent(structuredClone(first));
  assert.equal(out.properties.$process_person_profile, false);
  const absent = structuredClone(first);
  delete absent.properties.$process_person_profile;
  assert.equal(
    analytics.sanitizePostHogEvent(absent).properties.$process_person_profile,
    false,
  );
});

// posthog-js 1.439 sends $elements_chain (a string), not $elements. Seen in a real browser on 2026-12-08: every
// $autocapture was dropped, so no autocapture event ever reached the Stage project.
test("$autocapture with only $elements_chain keeps the allowed control and nothing else of the chain", () => {
  const chain =
    'button.analytics-settings-button:attr__class="analytics-settings-button"attr__data-analytics-control="analytics_settings"nth-child="2"nth-of-type="1"text="Analytics settings";footer.site-footer:attr__class="site-footer"nth-child="4"nth-of-type="1";body:nth-child="2"nth-of-type="1"';
  const out = analytics.sanitizePostHogEvent({
    event: "$autocapture",
    properties: {
      distinct_id: ANON,
      $event_type: "click",
      $elements_chain: chain,
      $el_text: "Analytics settings",
    },
    timestamp: new Date(0),
    uuid: "u",
  });
  assert.ok(out, "$autocapture is dropped");
  assert.deepEqual(out.properties.$elements, [
    {
      tag_name: "button",
      "attr__data-analytics-control": "analytics_settings",
    },
  ]);
  assert.equal(Object.hasOwn(out.properties, "$elements_chain"), false);
  assert.equal(Object.hasOwn(out.properties, "$el_text"), false);
  assert.doesNotMatch(JSON.stringify(out), /site-footer|Analytics settings/);
});

test("$autocapture is dropped when the chain holds no allowed control", () => {
  for (const chain of [
    'button.x:attr__data-analytics-control="not_a_control"',
    'div.card:attr__data-analytics-control="analytics_settings"',
    'button.x:nth-child="1"',
    "",
  ])
    assert.equal(
      analytics.sanitizePostHogEvent({
        event: "$autocapture",
        properties: {
          distinct_id: ANON,
          $event_type: "click",
          $elements_chain: chain,
        },
        timestamp: new Date(0),
        uuid: "u",
      }),
      null,
      chain,
    );
});

// rrweb plugin events (type 6) made the whole first batch fail, so replays had no full snapshot (2026-12-08).
test("$snapshot drops rrweb plugin events and keeps the rest of the batch", () => {
  const out = analytics.sanitizePostHogEvent({
    event: "$snapshot",
    properties: {
      distinct_id: ANON,
      $session_id: "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5c",
      $window_id: "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5d",
      $snapshot_data: [
        { type: 4, timestamp: 1, data: { href: "x", width: 1, height: 1 } },
        {
          type: 6,
          timestamp: 2,
          data: { plugin: "rrweb/console@1", payload: { level: "log" } },
        },
        { type: 2, timestamp: 3, data: { node: { id: 1 } } },
      ],
    },
    timestamp: new Date(0),
    uuid: "u",
  });
  assert.ok(out, "$snapshot is dropped");
  assert.deepEqual(
    out.properties.$snapshot_data.map((e) => e.type),
    [4, 2],
  );
  assert.doesNotMatch(JSON.stringify(out), /rrweb\/console/);
  assert.equal(
    analytics.sanitizePostHogEvent({
      event: "$snapshot",
      properties: {
        distinct_id: ANON,
        $session_id: "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5c",
        $window_id: "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5d",
        $snapshot_data: [{ type: 6, timestamp: 2, data: { plugin: "p" } }],
      },
      timestamp: new Date(0),
      uuid: "u",
    }),
    null,
  );
  // Unknown types other than plugin events still fail the whole batch.
  assert.equal(
    analytics.sanitizePostHogEvent({
      event: "$snapshot",
      properties: {
        distinct_id: ANON,
        $session_id: "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5c",
        $window_id: "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5d",
        $snapshot_data: [
          { type: 7, timestamp: 2, data: {} },
          { type: 2, timestamp: 3, data: { node: { id: 1 } } },
        ],
      },
      timestamp: new Date(0),
      uuid: "u",
    }),
    null,
  );
});
