import {
  test as base,
  expect,
  type Browser,
  type BrowserContext,
} from "@playwright/test";
import { readFileSync } from "node:fs";

// One place that decides where the browser suite runs. Without PAL_SITE_URL it runs against the local static
// server (playwright.config.ts starts it). With PAL_SITE_URL it runs against that live host and starts no server.
// Every spec imports { test, expect } from here, so a new spec needs only that one import line.
//
// Allowed live targets: the Stage host, the production host, or a loopback address (a local check of the live code
// path). Stage has no login since 2026-12-06, so no header is required. If CF_ACCESS_CLIENT_ID and
// CF_ACCESS_CLIENT_SECRET are set, they go only to requests whose origin is the Stage origin: never as global
// extraHTTPHeaders (they would reach PostHog, Google Calendar and font hosts).

export const STAGE_ORIGIN = "https://staging.practical-ai-leadership.com";
export const PRODUCTION_ORIGIN = "https://practical-ai-leadership.com";

export type Live = {
  origin: string;
  kind: "staging" | "production" | "loopback";
};

/** The live target, or null for a local run. Throws for a URL that is not allowed. */
export function liveTarget(env: NodeJS.ProcessEnv = process.env): Live | null {
  const raw = env.PAL_SITE_URL;
  if (raw === undefined || raw === "") return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`PAL_SITE_URL "${raw}" is not a URL`);
  }
  const origin = url.origin;
  let kind: Live["kind"];
  if (origin === STAGE_ORIGIN) kind = "staging";
  else if (origin === PRODUCTION_ORIGIN) kind = "production";
  else if (url.protocol === "http:" && url.hostname === "127.0.0.1" && url.port)
    kind = "loopback";
  else
    throw new Error(
      `PAL_SITE_URL "${raw}" refused: use ${STAGE_ORIGIN}, ${PRODUCTION_ORIGIN} or http://127.0.0.1:<port>`,
    );
  return { origin, kind };
}

// The analytics specs read NEXT_PUBLIC_PAL_* from the test process. For a Stage or production run they come from
// analytics/posthog-projects.json (the lookup ops/scripts/build_environment.sh uses). A missing value throws when the
// config loads, so a live run can never pass by skipping the analytics specs. One exception: a project entry with a
// null token AND a non-empty string "analytics_off" (production until 2026-12-08) means analytics are off on purpose.
// Then no token or host variable is set, the function returns the reason, the analytics specs skip with it, and
// analytics-off.spec.ts checks the off state. Every other missing value still throws.
function applyAnalyticsEnv(target: Live): string | null {
  const { host, ui_host, projects } = JSON.parse(
    readFileSync(
      new URL("../../analytics/posthog-projects.json", import.meta.url),
      "utf8",
    ),
  ) as {
    host?: string;
    ui_host?: string;
    projects: {
      deployment: string;
      token: string | null;
      analytics_off?: unknown;
    }[];
  };
  const entry = projects.find((p) => p.deployment === target.kind);
  const token = entry?.token;
  if (
    entry &&
    !token &&
    typeof entry.analytics_off === "string" &&
    entry.analytics_off !== ""
  ) {
    process.env.NEXT_PUBLIC_PAL_DEPLOYMENT = target.kind;
    process.env.NEXT_PUBLIC_PAL_SITE_ORIGIN = target.origin;
    return entry.analytics_off;
  }
  if (!token || !host || !ui_host)
    throw new Error(
      `No analytics values for ${target.kind} in analytics/posthog-projects.json (token, host, ui_host): a live run must not skip the analytics specs`,
    );
  process.env.NEXT_PUBLIC_PAL_DEPLOYMENT = target.kind;
  process.env.NEXT_PUBLIC_PAL_SITE_ORIGIN = target.origin;
  process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN = token;
  process.env.NEXT_PUBLIC_PAL_POSTHOG_HOST = host;
  process.env.NEXT_PUBLIC_PAL_POSTHOG_UI_HOST = ui_host;
  return null;
}

export const live = liveTarget();
/** The reason analytics are off on this target (production until 2026-12-08), or null when they are on or the run is local. */
export const analyticsOff: string | null =
  live && live.kind !== "loopback" ? applyAnalyticsEnv(live) : null;
/** True when the suite runs against a real Stage or production host (not loopback). */
export const liveRemote = live !== null && live.kind !== "loopback";

export function stageHeaders(
  env: NodeJS.ProcessEnv = process.env,
): Record<string, string> | null {
  const id = env.CF_ACCESS_CLIENT_ID;
  const secret = env.CF_ACCESS_CLIENT_SECRET;
  if (!id || !secret) return null;
  return { "CF-Access-Client-Id": id, "CF-Access-Client-Secret": secret };
}

async function guardContext(context: BrowserContext): Promise<void> {
  if (!live) return;
  const headers = live.kind === "staging" ? stageHeaders() : null;
  if (headers) {
    await context.route(
      (url) => url.origin === STAGE_ORIGIN,
      (route) =>
        route.continue({
          headers: { ...route.request().headers(), ...headers },
        }),
    );
  }
  // Production events from these runs must be marked as test traffic.
  if (liveRemote) {
    await context.addInitScript(() =>
      localStorage.setItem("pal-internal-traffic", "1"),
    );
  }
}

const patched = new WeakSet<Browser>();

export const test = base.extend<{ _liveGuard: void }>({
  // Contexts that specs create with browser.newContext() get the same guard as the built-in `context`.
  browser: [
    async ({ browser }, use) => {
      if (live && !patched.has(browser)) {
        patched.add(browser);
        const original = browser.newContext.bind(browser);
        browser.newContext = async (...args) => {
          const context = await original(...args);
          await guardContext(context);
          return context;
        };
      }
      await use(browser);
    },
    { scope: "worker" },
  ],
  _liveGuard: [
    async ({ context }, use) => {
      await guardContext(context);
      await use();
    },
    { auto: true },
  ],
  // API-style tests only ever call the target host, so the optional Access headers can sit on this context.
  request: async ({ playwright, baseURL }, use) => {
    const headers = live?.kind === "staging" ? stageHeaders() : null;
    const context = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: headers ?? undefined,
    });
    // Playwright's fixture callback, not a React hook (the fixture is named `request`).
    // eslint-disable-next-line react-hooks/rules-of-hooks
    await use(context);
    await context.dispose();
  },
});

export { expect };
