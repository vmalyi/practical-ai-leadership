#!/usr/bin/env node
// Builds one tagged practical-ai-leadership.com link. Rules: docs/concept/analytics/pal-link-tagging.md.
// Usage: node ops/scripts/link.mjs <source> <medium> <campaign> [content|-] [path]
//        node ops/scripts/link.mjs --comment <linkedin-post-url> <campaign> [path]
import { fileURLToPath } from "node:url";

export const ORIGIN = "https://practical-ai-leadership.com";
export const HOST = "practical-ai-leadership.com";

// The 16 pages of release 1 (docs/concept/2026-12-07_page-addresses.md). Every address ends with a slash.
export const PAGES = [
  "/",
  "/challenges/",
  "/about/",
  "/imprint/",
  "/privacy/",
  "/challenges/ai-application-screening/",
  "/challenges/candidate-ai-fluency-assessment/",
  "/challenges/proving-ai-fluency-to-clients/",
  "/challenges/ats-integration-with-ai/",
  "/challenges/recruitment-crm-and-ai/",
  "/challenges/candidate-outreach/",
  "/challenges/hard-to-fill-roles/",
  "/challenges/hard-to-fill-roles-for-agencies/",
  "/challenges/team-ai-workflows/",
  "/challenges/win-clients-recruitment-agency/",
  "/challenges/ai-training-for-recruiters/",
];

export const ALLOWED = {
  utm_source: [
    "linkedin", "email", "google", "bing", "chatgpt", "claude", "perplexity",
    "directory", "partner", "event", "shared", "newsletter", "referral", "direct",
  ],
  utm_medium: [
    "post", "article", "comment", "dm", "inmail", "profile", "signature", "sequence",
    "listing", "qr", "slides", "chat", "call", "organic", "social", "email", "referral", "cpc",
  ],
};
export const TAG_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
const NAME = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/u;

// A LinkedIn comment link names its post in utm_content: one letter for the kind and the ID, e.g.
// a7526704212634914816 for urn:li:activity:7526704212634914816. The ID stays a string (19 digits).
const POST_KINDS = { activity: "a", ugcPost: "u", share: "s" };
export const POST_TAG = /^([aus])(\d{15,22})$/u;

export function linkedinPostTag(postUrl) {
  const fail = () => {
    throw new Error(`"${postUrl}" is not a LinkedIn post link; copy the post's address (…/feed/update/urn:li:activity:… or …/posts/…-activity-…)`);
  };
  let url;
  try {
    url = new URL(/^https?:\/\//iu.test(postUrl) ? postUrl : `https://${postUrl}`);
  } catch {
    fail();
  }
  if (!/(^|\.)linkedin\.com$/u.test(url.hostname)) fail();
  const path = decodeURIComponent(url.pathname);
  const match =
    path.match(/^\/feed\/update\/urn:li:(activity|ugcPost|share):(\d{15,22})\/?$/u) ??
    path.match(/^\/posts\/[^/]*-(activity|ugcPost|share)-(\d{15,22})(?:-[^/]*)?\/?$/u);
  if (!match) fail();
  return `${POST_KINDS[match[1]]}${match[2]}`;
}

export function buildLink({ source, medium, campaign, content, path = "/" }) {
  const fail = (message) => {
    throw new Error(message);
  };
  const closed = (key, given) => {
    if (!ALLOWED[key].includes(given)) fail(`${key} "${given}" is not allowed; use one of: ${ALLOWED[key].join(", ")}`);
  };
  const named = (key, given) => {
    if (!NAME.test(given ?? "")) fail(`${key} "${given}" must be lowercase letters, digits and dashes, up to 64 characters`);
  };
  closed("utm_source", source);
  closed("utm_medium", medium);
  named("utm_campaign", campaign);
  if (content !== undefined && content !== "") named("utm_content", content);
  if (source === "linkedin" && medium === "comment" && !POST_TAG.test(content ?? ""))
    fail("a LinkedIn comment link names its post; build it with: node ops/scripts/link.mjs --comment <post-link> <campaign> [path]");
  if (!PAGES.includes(path)) fail(`path "${path}" is not a page of the site; use one of: ${PAGES.join(" ")}`);
  const url = new URL(path, ORIGIN);
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", medium);
  url.searchParams.set("utm_campaign", campaign);
  if (content) url.searchParams.set("utm_content", content);
  return url.toString();
}

export function buildCommentLink({ post, campaign, path = "/" }) {
  return buildLink({ source: "linkedin", medium: "comment", campaign, content: linkedinPostTag(post), path });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  let usage;
  let run;
  if (args[0] === "--comment") {
    const [, post, campaign, path] = args;
    usage = "Usage: node ops/scripts/link.mjs --comment <linkedin-post-url> <campaign> [path]";
    run = post && campaign && (() => buildCommentLink({ post, campaign, path: path || "/" }));
  } else {
    const [source, medium, campaign, content, path] = args;
    usage = "Usage: node ops/scripts/link.mjs <source> <medium> <campaign> [content|-] [path]";
    run = source && medium && campaign && (() =>
      buildLink({ source, medium, campaign, content: content === "-" ? undefined : content, path: path || "/" }));
  }
  if (!run) {
    console.error(usage);
    process.exit(2);
  }
  try {
    console.log(run());
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
