import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import "./helpers/ts-alias.mjs";

const registry = await import("../lib/analytics-registry.ts");
const data = JSON.parse(
  readFileSync(
    new URL("../analytics/acquisition-value-registry.json", import.meta.url),
    "utf8",
  ),
);
const pages = JSON.parse(
  readFileSync(new URL("../content/pages.json", import.meta.url), "utf8"),
).pages;

test("the site keeps only utm_source, utm_medium, utm_campaign and utm_content", () => {
  assert.deepEqual(Object.keys(data.campaign_values), [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
  ]);
  assert.deepEqual(
    registry.registeredCampaignValues(
      "?utm_source=linkedin&utm_medium=post&utm_campaign=a-b&utm_content=cta&utm_term=x&gclid=1&fbclid=2&ref=3",
    ),
    {
      utm_source: "linkedin",
      utm_medium: "post",
      utm_campaign: "a-b",
      utm_content: "cta",
    },
  );
});

test("short names pass for campaign and content only; anything else becomes other", () => {
  assert.equal(
    registry.normalCampaignValue("utm_campaign", "ai-training-2027"),
    "ai-training-2027",
  );
  assert.equal(
    registry.normalCampaignValue("utm_source", "linkedin"),
    "linkedin",
  );
  assert.equal(registry.normalCampaignValue("utm_source", "my-blog"), "other");
  assert.equal(
    registry.normalCampaignValue("utm_source", "chatgpt.com"),
    "chatgpt",
  );
  for (const bad of [
    "x".repeat(65),
    "Launch-Post",
    "https://x.io",
    "a@b.de",
    "two words",
  ])
    assert.equal(registry.normalCampaignValue("utm_campaign", bad), "other");
});

test("the registry route map is exactly the 16 page addresses of content/pages.json in both languages, each with a closing slash", () => {
  const listed = pages.flatMap((page) => [page.address, page.addressDe]);
  const mapped = Object.keys(data.route_map).filter((p) => p.startsWith("/"));
  assert.equal(listed.length, 32);
  for (const page of pages)
    assert.equal(
      data.route_map[page.addressDe],
      `de_${data.route_map[page.address]}`,
    );
  assert.deepEqual([...mapped].sort(), [...listed].sort());
  assert.ok(mapped.every((p) => p.endsWith("/")));
  assert.equal(
    new Set(Object.values(data.route_map)).size,
    Object.values(data.route_map).length,
  );
  for (const path of mapped)
    assert.equal(registry.routeKey(path), data.route_map[path]);
  assert.equal(
    registry.routeKey("/about"),
    "about",
    "no closing slash still finds the page",
  );
  assert.equal(registry.routeKey("/nope/"), "other_public");
  assert.equal(
    registry.canonicalPath("hard_to_fill_roles"),
    "/challenges/hard-to-fill-roles/",
  );
});

test("referrers: AI assistants, search engines and the PAL hosts are named; anything else is a star", () => {
  assert.equal(
    registry.registeredReferrerHost("https://chatgpt.com/c/1"),
    "chatgpt.com",
  );
  assert.equal(
    registry.registeredReferrerHost("https://www.google.de/"),
    "google.com",
  );
  assert.equal(
    registry.registeredReferrerHost("https://practical-ai-leadership.com/"),
    "practical-ai-leadership.com",
  );
  assert.equal(
    registry.registeredReferrerHost("https://random.example/path?x=1"),
    "*",
  );
  assert.equal(registry.registeredReferrerHost("not a url"), "*");
  assert.equal(
    registry
      .registeredReferrerHost("https://chatgpt.com/c/1?secret=1")
      .includes("secret"),
    false,
  );
});
