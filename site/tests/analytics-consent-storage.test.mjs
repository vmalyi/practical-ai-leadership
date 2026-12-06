import assert from "node:assert/strict";
import test from "node:test";
import "./helpers/ts-alias.mjs";
import { installBrowser, storage } from "./helpers/browser-globals.mjs";

installBrowser();
const state = await import("../lib/analytics-consent-state.ts");
const config = await import("../lib/analytics-config.ts");

const DAY = 24 * 60 * 60 * 1000;
const now = Date.parse("2026-12-07T10:00:00Z");

test("the choice is stored under pal-analytics-consent for 180 days with the policy version", () => {
  assert.equal(state.LOCAL_CHOICE_KEY, "pal-analytics-consent");
  assert.equal(state.CHOICE_LIFETIME_DAYS, 180);
  const store = storage();
  state.writeLocalChoice("accepted", now, store);
  const value = JSON.parse(store.getItem("pal-analytics-consent"));
  assert.deepEqual(Object.keys(value).sort(), [
    "choice",
    "decided_at",
    "expires_at",
    "policy_version",
  ]);
  assert.equal(value.choice, "accepted");
  assert.equal(value.policy_version, config.POLICY_VERSION);
  assert.equal(
    Date.parse(value.expires_at) - Date.parse(value.decided_at),
    180 * DAY,
  );
  assert.deepEqual(store.keys(), ["pal-analytics-consent"]);
});

test("a choice reads back until the day it expires, then it is removed", () => {
  for (const choice of ["accepted", "rejected", "withdrawn"]) {
    const store = storage();
    state.writeLocalChoice(choice, now, store);
    assert.equal(state.readLocalChoice(now + 179 * DAY, store), choice);
    assert.equal(state.readLocalChoice(now + 180 * DAY, store), null);
    assert.equal(store.getItem("pal-analytics-consent"), null);
  }
});

test("a stale policy version, an unknown choice and broken JSON all ask again", () => {
  for (const raw of [
    JSON.stringify({
      choice: "accepted",
      expires_at: new Date(now + DAY).toISOString(),
      policy_version: "old",
    }),
    JSON.stringify({
      choice: "maybe",
      expires_at: new Date(now + DAY).toISOString(),
      policy_version: config.POLICY_VERSION,
    }),
    JSON.stringify({
      choice: "accepted",
      policy_version: config.POLICY_VERSION,
    }),
    "{not json",
  ]) {
    const store = storage();
    store.setItem("pal-analytics-consent", raw);
    assert.equal(state.readLocalChoice(now, store), null);
    assert.equal(store.getItem("pal-analytics-consent"), null);
  }
});

test("the analytics configuration needs the PAL variables and the right host", () => {
  const original = { ...process.env };
  try {
    assert.ok(config.getAnalyticsConfig());
    process.env.NEXT_PUBLIC_PAL_DEPLOYMENT = "production";
    assert.equal(
      config.getAnalyticsConfig(),
      null,
      "staging page host with a production build",
    );
    process.env.NEXT_PUBLIC_PAL_DEPLOYMENT = "staging";
    process.env.NEXT_PUBLIC_PAL_POSTHOG_HOST = "https://evil.example";
    assert.equal(config.getAnalyticsConfig(), null);
    process.env.NEXT_PUBLIC_PAL_POSTHOG_HOST =
      "https://ph.practical-ai-leadership.com";
    assert.ok(
      config.getAnalyticsConfig(),
      "a managed proxy on a PAL subdomain",
    );
    process.env.NEXT_PUBLIC_PAL_POSTHOG_HOST =
      "http://ph.practical-ai-leadership.com";
    assert.equal(config.getAnalyticsConfig(), null);
    process.env.NEXT_PUBLIC_PAL_POSTHOG_HOST = "https://eu.i.posthog.com";
    process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN = "not-a-token";
    assert.equal(config.getAnalyticsConfig(), null);
    process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN =
      original.NEXT_PUBLIC_PAL_POSTHOG_TOKEN;
    process.env.NEXT_PUBLIC_PAL_DEPLOYMENT = "local";
    assert.equal(
      config.getAnalyticsConfig(),
      null,
      "local build on a PAL host",
    );
    delete process.env.NEXT_PUBLIC_PAL_DEPLOYMENT;
    assert.equal(config.getAnalyticsConfig(), null);
  } finally {
    Object.assign(process.env, original);
  }
});
