"use client";

import acquisitionRegistry from "../analytics/acquisition-value-registry.json" with { type: "json" };
import type { Deployment } from "@/lib/analytics-config";

const campaignValues = acquisitionRegistry.campaign_values as Record<
  string,
  string[]
>;
const routeMap = acquisitionRegistry.route_map as Record<string, string>;
const campaignPattern = new RegExp(acquisitionRegistry.campaign_pattern, "u");
const patternKeys = new Set<string>(acquisitionRegistry.campaign_pattern_keys);
const referrerHosts = acquisitionRegistry.referrer_hosts as Record<
  string,
  string
>;

// The 16 page addresses in English and German (P1-WP-12), each with its closing slash
// (docs/concept/2026-12-07_page-addresses.md, content/pages.json addressDe). German route keys start with "de_".
export const PAGE_PATHS: readonly string[] = Object.keys(routeMap).filter(
  (path) => path.startsWith("/"),
);

function normalizedPath(pathname: string): string {
  if (pathname === "/") return "/";
  const withLeading = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function routeKey(
  pathname = typeof window === "undefined" ? "/" : window.location.pathname,
): string {
  const path = normalizedPath(pathname);
  return Object.hasOwn(routeMap, path) && path.startsWith("/")
    ? routeMap[path]
    : routeMap["*"];
}

export function canonicalPath(key: string): string {
  const match = Object.entries(routeMap).find(
    ([path, value]) => !["*", "404"].includes(path) && value === key,
  );
  return match?.[0] ?? "/";
}

export const SITE_ORIGINS: Record<Deployment, string> = {
  local: "https://practical-ai-leadership.com",
  production: "https://practical-ai-leadership.com",
  staging: "https://staging.practical-ai-leadership.com",
};

export function canonicalUrl(deployment: Deployment, key: string): string {
  return `${SITE_ORIGINS[deployment]}${canonicalPath(key)}`;
}

const SOURCE_ALIASES: Record<string, string> = {
  "chatgpt.com": "chatgpt",
  "perplexity.ai": "perplexity",
  "claude.ai": "claude",
};

/** A link tag as the registry allows it: a listed value, a short name for campaign and content, else "other". */
export function normalCampaignValue(key: string, raw: string): string {
  // AI assistants tag their links with their own domain (ChatGPT adds utm_source=chatgpt.com): file them under the
  // assistant's listed name, not under "other".
  if (key === "utm_source" && Object.hasOwn(SOURCE_ALIASES, raw))
    return SOURCE_ALIASES[raw];
  if (campaignValues[key]?.includes(raw)) return raw;
  if (patternKeys.has(key) && campaignPattern.test(raw)) return raw;
  return "other";
}

/** Only the four allowed link tags; every other query key is ignored. */
export function registeredCampaignValues(
  search = typeof window === "undefined" ? "" : window.location.search,
): Record<string, string> {
  const parameters = new URLSearchParams(search);
  const output: Record<string, string> = {};
  for (const key of Object.keys(campaignValues)) {
    const raw = parameters.get(key);
    if (raw !== null) output[key] = normalCampaignValue(key, raw);
  }
  return output;
}

const GOOGLE_COUNTRY_SITE =
  /^google\.(?:[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/u;

// One registry host per search engine or site, whatever regional or redirect host it sends.
const HOST_ALIASES: readonly (readonly [RegExp, string])[] = [
  [GOOGLE_COUNTRY_SITE, "google.com"],
  [/^(?:[a-z]{2}\.)?(?:r\.)?search\.yahoo\.com$/u, "search.yahoo.com"],
  [/^(?:ya\.ru|yandex\.(?:[a-z]{2,3}|com\.[a-z]{2}))$/u, "yandex.com"],
  [/^cn\.bing\.com$/u, "bing.com"],
  [/^(?:l|lm|m)\.facebook\.com$/u, "facebook.com"],
  [/^[a-z]{2}\.linkedin\.com$/u, "linkedin.com"],
];

function registryHost(hostname: string): string {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  for (const [pattern, name] of HOST_ALIASES)
    if (pattern.test(host)) return name;
  return host;
}

// The default is where this visit started, not document.referrer of a later page.
export function registeredReferrerHost(
  referrer = visitStart()?.referrer ?? "",
): string {
  if (!referrer) return "";
  try {
    const hostname = registryHost(new URL(referrer).hostname);
    return Object.hasOwn(referrerHosts, hostname) ? hostname : "*";
  } catch {
    return "*";
  }
}

// Where this visit started: the referrer, first page and its link tags, read once on the first page. Kept in page
// memory only (no cookie, no storage); it goes out only after consent, as the analytics referrer and link tags.
type VisitStart = { referrer: string; pathname: string; search: string };
let start: VisitStart | null = null;

// The browser-language redirect (lib/locales.ts) hides the referring site, so it passes the site's host name as
// ?from=. That host stands in for the referrer (P1-WP-12); dropFromParam takes ?from= out of the address after the
// page has hydrated (an earlier history change is overwritten by the router's own first entry).
export function rememberVisitStart(): void {
  if (start !== null || typeof window === "undefined") return;
  const from = new URLSearchParams(window.location.search).get("from");
  start = {
    referrer:
      from !== null && /^[a-z0-9.-]+$/i.test(from)
        ? `https://${from}/`
        : typeof document === "undefined"
          ? ""
          : document.referrer,
    pathname: window.location.pathname,
    search: window.location.search,
  };
}

export function dropFromParam(): void {
  if (typeof window === "undefined") return;
  const query = new URLSearchParams(window.location.search);
  if (!query.has("from")) return;
  query.delete("from");
  const rest = query.toString();
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}${rest ? `?${rest}` : ""}${window.location.hash}`,
  );
}

function visitStart(): VisitStart | null {
  rememberVisitStart();
  return start;
}

/** The link tags of this visit's first page, which PostHog's events carry for this visit only. */
export function visitCampaignValues(): Record<string, string> {
  const first = visitStart();
  return first === null
    ? registeredCampaignValues()
    : registeredCampaignValues(first.search);
}

export { campaignValues };
