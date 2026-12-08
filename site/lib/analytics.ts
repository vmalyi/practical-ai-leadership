"use client";

import type {
  BeforeSendFn,
  PostHog,
} from "posthog-js/dist/module.full.no-external";
import browserSchemas from "../analytics/browser-event-schemas.json" with { type: "json" };
import {
  getAnalyticsConfig,
  POLICY_VERSION,
  type Deployment,
} from "@/lib/analytics-config";
import {
  ANALYTICS_EVENT,
  ANALYTICS_READY,
  ASK_AI_ASSISTANTS,
  FILM_SLUG,
  LANDING_DESTINATIONS,
  PLACEMENTS,
  type NamedEvent,
  type SafeProperties,
} from "@/lib/analytics-events";
import {
  campaignValues,
  canonicalPath,
  canonicalUrl,
  normalCampaignValue,
  PAGE_PATHS,
  registeredReferrerHost,
  routeKey,
  visitCampaignValues,
} from "@/lib/analytics-registry";
import { eventFitsByteBudget } from "@/lib/analytics-wire-contract";

const POSTHOG_ANONYMOUS_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EMAIL_LIKE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const CLOSED_VALUES: Record<string, readonly (string | number)[]> = {
  assistant: ASK_AI_ASSISTANTS,
  control_key: [
    "header_booking",
    "hero_booking",
    "section_booking",
    "final_booking",
    "footer_booking",
    "ask_ai_chatgpt",
    "ask_ai_claude",
    "ask_ai_perplexity",
    "ask_ai_gemini",
    "demo_video",
    "privacy_link",
    "analytics_settings",
    "analytics_accept",
    "analytics_reject",
  ],
  destination: LANDING_DESTINATIONS,
  placement: PLACEMENTS,
};

// Internal test traffic (the Stage proof, the automation browser): the one person property the site may set.
export const INTERNAL_TRAFFIC_KEY = "pal-internal-traffic";
export const INTERNAL_TRAFFIC_SENT_KEY = "pal-internal-traffic-sent";
export const INTERNAL_TRAFFIC_PROPERTY = "$internal_or_test_user";

const schemas = new Map(
  browserSchemas.events.map((schema) => [schema.event, schema] as const),
);

let client: PostHog | null = null;
let clientPromise: Promise<PostHog | null> | null = null;
let eventForwarderInstalled = false;

function finiteNumber(value: unknown, max = 86_400_000): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.min(value, max)
    : undefined;
}

function boundedString(
  value: unknown,
  max = 128,
  pattern = /^[\w .:/+-]+$/u,
): string | undefined {
  return typeof value === "string" &&
    value.length > 0 &&
    value.length <= max &&
    pattern.test(value)
    ? value
    : undefined;
}

function safeElements(
  value: unknown,
): Array<Record<string, string>> | undefined {
  if (!Array.isArray(value)) return undefined;
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const tag = record.tag_name;
    const control = record["attr__data-analytics-control"];
    if (
      (tag === "a" || tag === "button") &&
      typeof control === "string" &&
      CLOSED_VALUES.control_key.includes(control)
    )
      return [{ tag_name: tag, "attr__data-analytics-control": control }];
  }
  return undefined;
}

/**
 * posthog-js 1.439 sends the clicked element path as the string $elements_chain ("button.cls:attr__x=\"y\"...;footer...")
 * instead of the $elements array. This reads, element by element, only the tag name and the data-analytics-control
 * value, so safeElements() gets the same two fields as from an $elements array. Nothing else of the chain is kept.
 */
export function elementsFromChain(
  chain: unknown,
): Array<Record<string, string>> | undefined {
  if (typeof chain !== "string" || chain.length > 20_000) return undefined;
  const elements: Array<Record<string, string>> = [];
  for (const part of chain.split(";").slice(0, 64)) {
    const tag = /^([a-z][a-z0-9-]*)/.exec(part)?.[1];
    const control = /attr__data-analytics-control="([a-z0-9_]+)"/.exec(
      part,
    )?.[1];
    if (tag && control)
      elements.push({ tag_name: tag, "attr__data-analytics-control": control });
  }
  return elements;
}

function safeHeatmap(
  value: unknown,
  deployment: Deployment,
  key: string,
):
  Record<string, Array<Record<string, boolean | number | string>>> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return undefined;
  const points: Array<Record<string, boolean | number | string>> = [];
  const maxX = Math.max(window.innerWidth, 1);
  const maxY = Math.min(
    Math.max(document.documentElement.scrollHeight, window.innerHeight, 1),
    100_000,
  );
  for (const rows of Object.values(value as Record<string, unknown>)) {
    if (!Array.isArray(rows)) continue;
    for (const row of rows.slice(0, 500)) {
      if (!row || typeof row !== "object") continue;
      const item = row as Record<string, unknown>;
      const x = finiteNumber(item.x, maxX);
      const y = finiteNumber(item.y, maxY);
      if (
        x === undefined ||
        y === undefined ||
        (item.type !== "click" && item.type !== "mousemove")
      )
        continue;
      points.push({
        target_fixed: item.target_fixed === true,
        type: item.type,
        x,
        y,
      });
    }
  }
  return points.length
    ? { [canonicalUrl(deployment, key)]: points }
    : undefined;
}

function safeDistinctId(value: unknown): string | undefined {
  return typeof value === "string" && POSTHOG_ANONYMOUS_ID.test(value)
    ? value
    : undefined;
}

function safeSnapshot(value: unknown): unknown[] | undefined {
  const reject = (reason: string): undefined => {
    if (getAnalyticsConfig()?.local)
      console.warn(`pal_snapshot_dropped:${reason}`);
    return undefined;
  };
  if (!Array.isArray(value) || value.length === 0) return reject("not_array");
  let encoded: string;
  try {
    encoded = JSON.stringify(value);
  } catch {
    return reject("not_serializable");
  }
  if (
    new TextEncoder().encode(encoded).byteLength >
      browserSchemas.max_snapshot_request_bytes ||
    EMAIL_LIKE.test(encoded)
  )
    return reject("size_or_email");
  let normalized: unknown[];
  try {
    normalized = JSON.parse(encoded) as unknown[];
  } catch {
    return reject("normalization");
  }

  // rrweb plugin events (type 6) are never sent: they are not needed to replay the page, and one of them in a batch
  // made the whole batch fail the check below, so the first full snapshot of a page never reached PostHog.
  normalized = normalized.filter(
    (event) =>
      !(
        event &&
        typeof event === "object" &&
        (event as Record<string, unknown>).type === 6
      ),
  );
  if (normalized.length === 0) return reject("plugin_events_only");

  const state = { nodes: 0, reason: "unknown" };
  const unsafe = (reason: string): false => {
    state.reason = reason;
    return false;
  };
  function structurallySafe(item: unknown, depth: number): boolean {
    state.nodes += 1;
    if (state.nodes > 1_000_000) return unsafe("nodes");
    if (depth > 256) return unsafe("depth");
    if (
      item === null ||
      typeof item === "boolean" ||
      typeof item === "undefined"
    )
      return true;
    if (typeof item === "number") return Number.isFinite(item);
    if (typeof item === "string")
      return (
        item.length <= browserSchemas.max_snapshot_request_bytes ||
        unsafe("string")
      );
    if (Array.isArray(item))
      return (
        (item.length <= 100_000 || unsafe("array")) &&
        item.every((child) => structurallySafe(child, depth + 1))
      );
    if (typeof item !== "object") return unsafe(`type_${typeof item}`);
    const entries = Object.entries(item as Record<string, unknown>);
    return (
      (entries.length <= 10_000 || unsafe("entries")) &&
      entries.every(
        ([key, child]) =>
          (key.length <= 128 || unsafe("key")) &&
          structurallySafe(child, depth + 1),
      )
    );
  }

  for (const event of normalized) {
    if (!event || typeof event !== "object" || Array.isArray(event))
      return reject("event_shape");
    const record = event as Record<string, unknown>;
    if (
      !Number.isInteger(record.type) ||
      (record.type as number) < 0 ||
      (record.type as number) > 5
    )
      return reject("event_type");
    if (
      typeof record.timestamp !== "number" ||
      !Number.isFinite(record.timestamp) ||
      record.timestamp < 0
    )
      return reject("event_timestamp");
    if (typeof record.data === "string") {
      if (
        !record.data.startsWith("\u001f\u008b") ||
        record.data.length > browserSchemas.max_snapshot_request_bytes
      )
        return reject("event_data_compression");
      continue;
    }
    if (
      !record.data ||
      typeof record.data !== "object" ||
      Array.isArray(record.data)
    )
      return reject(`event_data_${typeof record.data}`);
    if (!structurallySafe(record.data, 0))
      return reject(`event_data_structure_${state.reason}`);
  }
  return normalized;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// The autocapture URL allow-list: the 16 pages on the two site hosts, plus loopback when the deployment is local.
export function autocaptureUrlAllowlist(local: boolean): RegExp[] {
  const paths = PAGE_PATHS.map(escapeRegExp).join("|");
  return [
    new RegExp(
      `^https://(?:staging\\.)?practical-ai-leadership\\.com(?:${paths})$`,
    ),
    ...(local
      ? [
          new RegExp(
            `^http://(?:localhost|127\\.0\\.0\\.1|[a-z0-9-]+\\.localhost):\\d+(?:${paths})$`,
          ),
        ]
      : []),
  ];
}

function nonEmpty(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).length > 0
  );
}

/** True only in a browser whose owner set localStorage "pal-internal-traffic" to "1" (no URL parameter sets it). */
export function internalTrafficFlag(
  storage: Pick<Storage, "getItem"> | undefined = typeof localStorage ===
  "undefined"
    ? undefined
    : localStorage,
): boolean {
  try {
    return storage?.getItem(INTERNAL_TRAFFIC_KEY) === "1";
  } catch {
    return false;
  }
}

/** Exactly { $internal_or_test_user: true } and nothing else. */
export function isInternalTrafficSet(
  value: unknown,
): value is Record<string, true> {
  if (!nonEmpty(value)) return false;
  const keys = Object.keys(value);
  return (
    keys.length === 1 &&
    keys[0] === INTERNAL_TRAFFIC_PROPERTY &&
    value[INTERNAL_TRAFFIC_PROPERTY] === true
  );
}

function safeProperty(
  name: string,
  value: unknown,
  deployment: Deployment,
  key: string,
): unknown {
  if (name === "deployment") return deployment;
  if (name === "route_key") return key;
  if (name === "policy_version") return POLICY_VERSION;
  if (name === "$set")
    return isInternalTrafficSet(value)
      ? { [INTERNAL_TRAFFIC_PROPERTY]: true }
      : undefined;
  if (name === "$current_url") return canonicalUrl(deployment, key);
  if (name === "$pathname" || name === "$prev_pageview_pathname")
    return canonicalPath(key);
  if (name === "$host") return new URL(canonicalUrl(deployment, key)).host;
  if (name === "$referrer" || name === "referrer_host")
    return registeredReferrerHost();
  // The same normalised host under PostHog's own name, which its channel type reads; "$direct" is PostHog's value for
  // a visit without a referrer.
  if (name === "$referring_domain")
    return registeredReferrerHost() || "$direct";
  if (name === "$elements") return safeElements(value);
  if (name === "$heatmap_data") return safeHeatmap(value, deployment, key);
  if (name === "$snapshot_data") return safeSnapshot(value);
  if (name === "$event_type") return value === "click" ? value : undefined;
  if (name.startsWith("$web_vitals_") && name.endsWith("_value"))
    return finiteNumber(value, 900_000);
  if (
    ["$prev_pageview_duration", "$viewport_height", "$viewport_width"].includes(
      name,
    )
  )
    return finiteNumber(value);
  // Set after the loop from the site's own internal-traffic flag, never from the SDK's value.
  if (name === "$process_person_profile") return undefined;
  if (name === "film")
    return typeof value === "string" && FILM_SLUG.test(value)
      ? value
      : undefined;
  if (Object.hasOwn(CLOSED_VALUES, name))
    return CLOSED_VALUES[name].includes(value as never) ? value : undefined;
  if (Object.hasOwn(campaignValues, name))
    return typeof value !== "string"
      ? undefined
      : normalCampaignValue(name, value);
  if (name === "distinct_id") return safeDistinctId(value);
  // PostHog tells people from bots by the browser's user agent; without it every page view is "Automation".
  if (name === "$raw_user_agent")
    return boundedString(value, 1000, /^[\x20-\x7e]+$/);
  if (["$session_id", "$window_id", "$device_id"].includes(name))
    return boundedString(value, 80, /^[A-Za-z0-9_-]+$/);
  if (
    [
      "$lib",
      "$lib_version",
      "$browser",
      "$browser_version",
      "$os",
      "$device_type",
      "$snapshot_source",
    ].includes(name)
  )
    return boundedString(value, 64);
  return undefined;
}

export const sanitizePostHogEvent: BeforeSendFn = (event) => {
  const config = getAnalyticsConfig();
  if (!event || !config) return null;
  const schema = schemas.get(event.event);
  if (!schema) return null;
  const input = event.properties ?? {};
  // $set: only the internal-traffic marker, only on the "$set" event, never anything else.
  if (event.event === "$set") {
    if (nonEmpty(event.$set) && !isInternalTrafficSet(event.$set)) return null;
    if (!isInternalTrafficSet(input.$set)) return null;
  } else if (nonEmpty(event.$set)) return null;
  // posthog-js adds its own first URL, referrer and campaign keys to a top-level $set_once (and $search_engine for
  // some referrers). That raw set is never forwarded and never a reason to drop the event: the output below is built
  // only from the schema's allow-list.
  const key = routeKey();
  const distinctId = safeDistinctId(input.distinct_id);
  if (!distinctId) return null;
  const output: Record<string, unknown> = {
    distinct_id: distinctId,
    token: config.projectToken,
  };
  for (const name of [
    ...schema.required_properties,
    ...schema.optional_properties,
  ]) {
    const safe = safeProperty(
      name,
      name === "$elements" && !Array.isArray(input.$elements)
        ? elementsFromChain(input.$elements_chain)
        : Object.hasOwn(input, name)
          ? input[name]
          : undefined,
      config.deployment,
      key,
    );
    if (safe !== undefined) output[name] = safe;
  }
  const missingProperties = schema.required_properties.filter(
    (property) => !Object.hasOwn(output, property),
  );
  if (missingProperties.length) return null;
  // The privacy page promises no location enrichment. The switch is set here, once, for every event that leaves the
  // sanitizer.
  output.$geoip_disable = true;
  // Person processing: on only in a browser marked as internal test traffic, where every event (from the first page
  // view on) also carries the marker, so the internal/test filter hides all of it. Every other visitor stays
  // personless.
  if (schema.optional_properties.includes("$process_person_profile")) {
    const internal = internalTrafficFlag();
    output.$process_person_profile = internal;
    if (internal) output.$set = { [INTERNAL_TRAFFIC_PROPERTY]: true };
  }
  if (
    event.event === "$web_vitals" &&
    !Object.keys(output).some(
      (property) =>
        property.startsWith("$web_vitals_") && property.endsWith("_value"),
    )
  )
    return null;
  const sanitized = {
    event: event.event,
    properties: output,
    timestamp: event.timestamp,
    uuid: event.uuid,
  };
  if (!eventFitsByteBudget(sanitized, schema.max_bytes)) return null;
  return sanitized;
};

function installEventForwarder(): void {
  if (eventForwarderInstalled) return;
  eventForwarderInstalled = true;
  window.addEventListener(ANALYTICS_EVENT, (rawEvent) => {
    if (!client || !(rawEvent instanceof CustomEvent)) return;
    const detail = rawEvent.detail as {
      event?: NamedEvent;
      properties?: SafeProperties;
    };
    if (detail.event) {
      // Events of a click that leaves the site go out at once, before the page unloads.
      const outbound =
        detail.event === "booking_link_opened" ||
        detail.event === "ask_ai_prompt_opened" ||
        (detail.event === "landing_cta_clicked" &&
          detail.properties?.destination === "booking");
      client.capture(
        detail.event,
        detail.properties ?? {},
        outbound
          ? { send_instantly: true, transport: "sendBeacon" }
          : undefined,
      );
    }
  });
}

/**
 * After Accept: when this browser is marked as internal test traffic (localStorage "pal-internal-traffic" is "1"),
 * set the one person property that PostHog's internal and test filter reads, once per browser. No URL parameter
 * switches it on.
 */
export function markInternalTraffic(
  posthog: Pick<PostHog, "setPersonProperties">,
  storage: Pick<Storage, "getItem" | "setItem"> = localStorage,
): boolean {
  try {
    if (storage.getItem(INTERNAL_TRAFFIC_KEY) !== "1") return false;
    if (storage.getItem(INTERNAL_TRAFFIC_SENT_KEY) === "1") return false;
    posthog.setPersonProperties({ [INTERNAL_TRAFFIC_PROPERTY]: true });
    storage.setItem(INTERNAL_TRAFFIC_SENT_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

async function analyticsClient(): Promise<PostHog | null> {
  const config = getAnalyticsConfig();
  if (!config) return null;
  if (client) return client;
  if (clientPromise) return clientPromise;
  clientPromise = import("posthog-js/dist/module.full.no-external")
    .then(({ default: posthog }) => {
      posthog.init(config.projectToken, {
        advanced_disable_feature_flags: true,
        advanced_disable_feature_flags_on_first_load: true,
        api_host: config.apiHost,
        autocapture: {
          capture_copied_text: false,
          css_selector_allowlist: ["[data-analytics-control]"],
          css_selector_ignorelist: [
            ".ph-no-capture",
            "[data-ph-no-autocapture]",
            "form *",
          ],
          dom_event_allowlist: ["click"],
          element_allowlist: ["a", "button"],
          url_allowlist: autocaptureUrlAllowlist(config.local),
        },
        before_send: sanitizePostHogEvent,
        capture_heatmaps: true,
        capture_pageleave: true,
        capture_pageview: "history_change",
        capture_performance: {
          network_timing: false,
          web_vitals: true,
          web_vitals_allowed_metrics: ["CLS", "FCP", "INP", "LCP"],
          web_vitals_attribution: false,
        },
        defaults: "2026-05-30",
        disable_compression: config.local,
        disable_external_dependency_loading: true,
        disable_session_recording: false,
        disable_surveys: true,
        disable_surveys_automatic_display: true,
        disable_web_experiments: true,
        enable_recording_console_log: false,
        ip: false,
        mask_all_element_attributes: false,
        mask_all_text: false,
        mask_personal_data_properties: true,
        opt_out_capturing_by_default: true,
        opt_out_capturing_persistence_type: "localStorage",
        person_profiles: "identified_only",
        persistence: "localStorage+cookie",
        property_denylist: [
          "$ip",
          "$search_engine",
          "$referring_domain",
          "$referrer",
        ],
        rageclick: false,
        request_batching: false,
        save_campaign_params: false,
        save_referrer: false,
        session_recording: {
          blockSelector: ".ph-no-capture",
          maskAllElementAttributes: true,
          maskAllInputs: false,
          maskInputOptions: {
            email: true,
            password: true,
            text: true,
            textarea: true,
          },
          maskCapturedNetworkRequestFn: (request) => {
            request.requestBody = undefined;
            request.responseBody = undefined;
            request.requestHeaders = {};
            request.responseHeaders = {};
            if (request.name) {
              try {
                const url = new URL(request.name, window.location.origin);
                request.name = `${url.origin}${url.pathname}`;
              } catch {
                request.name = "";
              }
            }
            return request;
          },
          maskTextSelector: null,
        },
        ui_host: config.uiHost,
      });
      // Link tags belong to the visit that brought them: a later visit without tags must not carry an earlier
      // visit's tags from PostHog's storage, or PostHog files the new session under the old campaign.
      const latest = visitCampaignValues();
      for (const key of Object.keys(campaignValues))
        if (!Object.hasOwn(latest, key)) posthog.unregister(key);
      posthog.register({
        deployment: config.deployment,
        ...latest,
        referrer_host: registeredReferrerHost(),
        route_key: routeKey(),
      });
      client = posthog;
      installEventForwarder();
      posthog.opt_in_capturing();
      posthog.startSessionRecording(true);
      markInternalTraffic(posthog);
      document.documentElement.dataset.analytics = "on";
      window.dispatchEvent(new Event(ANALYTICS_READY));
      return posthog;
    })
    .catch(() => null);
  return clientPromise;
}

export async function startAnonymousAnalytics(): Promise<boolean> {
  return (await analyticsClient()) !== null;
}

/** Names of the PostHog entries this site's token writes: the cookie and the local-storage entry share one name. */
export function postHogStorageName(projectToken: string): string {
  return `ph_${projectToken}_posthog`;
}

/** Cookie domains PostHog may have used: the host itself and each parent domain with at least two labels. */
function cookieDomains(hostname: string): string[] {
  const labels = hostname.split(".");
  const domains: string[] = [];
  for (let i = 0; i <= labels.length - 2; i += 1)
    domains.push(labels.slice(i).join("."));
  return domains;
}

/**
 * Removes the PostHog cookie and local-storage entry of this site's token. Runs after Reject and withdrawal, also
 * when PostHog did not start on this page, so only the site's own consent choice stays in the browser.
 */
export function clearPostHogStorage(projectToken: string): void {
  const name = postHogStorageName(projectToken);
  try {
    window.localStorage.removeItem(name);
  } catch {
    // Storage blocked: nothing was stored.
  }
  const expired = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  document.cookie = expired;
  for (const domain of cookieDomains(window.location.hostname))
    document.cookie = `${expired}; domain=.${domain}`;
}

export function stopAnalytics(): void {
  if (client) {
    client.stopSessionRecording();
    client.opt_out_capturing();
    // Pins persistence off in the config. Without it, a later config change inside PostHog (for example the answer
    // to its remote-config request, which can arrive after Reject) re-enables persistence and writes the cookie again.
    client.set_config({ disable_persistence: true });
    client.reset(true);
    // reset(true) writes a fresh identifier; disabled persistence removes it and stores nothing more on this page.
    client.persistence?.set_disabled(true);
    client.sessionPersistence?.set_disabled(true);
  }
  client = null;
  clientPromise = null;
  const config = getAnalyticsConfig();
  if (config) clearPostHogStorage(config.projectToken);
  delete document.documentElement.dataset.analytics;
}
