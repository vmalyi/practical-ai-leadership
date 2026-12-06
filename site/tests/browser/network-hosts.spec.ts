import { type BrowserContext, type Page } from "@playwright/test";
import { analyticsOff, expect, test } from "./live-target";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Network-log proof for the privacy page (P1-WP-08): every host a page contacts, and what it stores,
// with no choice, after Reject, after Accept, and after Accept then withdrawal in "Analytics settings".
// Needs a build with analytics on (same gate as the consent specs): see the analytics browser-check recipe.

const settings = JSON.parse(
  readFileSync(
    new URL("../../analytics/posthog-release-settings.json", import.meta.url),
    "utf8",
  ),
) as { api_host: string; managed_proxy: string | null };

// The event host and PostHog's remote-config host (JSON only). A managed proxy changes both: the test
// then fails until this list and the privacy page name the new host.
export const EVENT_HOST = new URL(settings.managed_proxy ?? settings.api_host)
  .host;
export const ANALYTICS_HOSTS = [
  EVENT_HOST,
  EVENT_HOST.replace(/^eu\.i\./, "eu-assets.i."),
];

// Marks the visitor as internal test traffic, in case an event ever passes the local answer below.
const INTERNAL_TRAFFIC_KEY = "pal-internal-traffic";

const { pages } = JSON.parse(
  readFileSync(new URL("../../content/pages.json", import.meta.url), "utf8"),
) as { pages: { id: string; address: string }[] };

const STATES = ["none", "reject", "accept", "withdraw"] as const;

const hostOf = (url: string): string | null => {
  try {
    const { protocol, host } = new URL(url);
    return protocol === "http:" || protocol === "https:" ? host : null;
  } catch {
    return null;
  }
};

const banner = (page: Page) =>
  page.getByRole("complementary", { name: "Optional analytics settings" });

async function choose(page: Page, label: string): Promise<void> {
  await page.getByRole("button", { name: label }).click();
  // Accept shows "Enabling…" first, so wait for the whole banner, not the button.
  await expect(banner(page)).toBeHidden({ timeout: 20_000 });
  await page.waitForLoadState("networkidle");
}

const waitForEvent = (context: BrowserContext) =>
  context
    .waitForEvent("request", {
      predicate: (request) => hostOf(request.url()) === EVENT_HOST,
      timeout: 20_000,
    })
    .then(() => true)
    .catch(() => false);

test.beforeEach(({}, testInfo) => {
  testInfo.setTimeout(90_000);
  test.skip(
    testInfo.project.name !== "chrome",
    "network evidence: chrome only",
  );
  test.skip(
    analyticsOff !== null,
    `analytics off on this target: ${analyticsOff}`,
  );
  test.skip(
    !process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN,
    "needs a build with analytics on",
  );
});

for (const item of pages) {
  for (const state of STATES) {
    test(`${item.address} (${state}) contacts and stores only what the privacy page names`, async ({
      browser,
      baseURL,
    }) => {
      const siteHost = new URL(baseURL ?? "http://127.0.0.1:8788").host;
      // A fresh context per page and state: no storage carries over.
      const context = await browser.newContext({ baseURL });
      await context.addInitScript((key) => {
        window.localStorage.setItem(key, "1");
        // posthog-js sends nothing from a browser that reports automation; hide it so Accept is real.
        Object.defineProperty(Object.getPrototypeOf(navigator), "webdriver", {
          get: () => false,
        });
      }, INTERNAL_TRAFFIC_KEY);
      // Events are answered locally, so no test data reaches the analytics project; the request is still logged.
      await context.route(
        (url) => url.host === EVENT_HOST,
        (route) => route.fulfill({ status: 200, json: { status: 1 } }),
      );
      const page = await context.newPage();
      const hosts = new Set<string>();
      const posthogRequests = new Set<string>();
      // The context sees requests from every page and frame, including iframes and workers.
      context.on("request", (request) => {
        const host = hostOf(request.url());
        if (!host) return;
        hosts.add(host);
        if (host.endsWith(".posthog.com"))
          posthogRequests.add(`${host}${new URL(request.url()).pathname}`);
      });

      await page.goto(item.address);
      await page.waitForLoadState("networkidle");

      let eventRequestSeen = false;
      if (state === "reject") await choose(page, "Reject analytics");
      if (state === "accept" || state === "withdraw") {
        const event = waitForEvent(context);
        await choose(page, "Accept analytics");
        eventRequestSeen = await event;
      }
      if (state === "withdraw") {
        await page.getByRole("button", { name: "Analytics settings" }).click();
        await expect(banner(page)).toBeVisible();
        await choose(page, "Reject analytics");
      }
      if (state !== "none") {
        // Reload once to see the stored state, scroll so lazy content loads, then watch for 2 s.
        await page.reload();
        await page.waitForLoadState("networkidle");
        await page.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight),
        );
        await page.waitForTimeout(2000);
        await page.waitForLoadState("networkidle");
      }

      const localStorageKeys = (
        await page.evaluate(() => Object.keys(window.localStorage))
      )
        .filter((key) => !key.startsWith("pal-internal-traffic"))
        .sort();
      const cookieNames = (await context.cookies()).map((c) => c.name).sort();
      const sortedHosts = [...hosts].sort();
      mkdirSync("test-results/network-hosts", { recursive: true });
      writeFileSync(
        `test-results/network-hosts/${item.id}--${state}.json`,
        JSON.stringify(
          {
            page: item.address,
            state,
            hosts: sortedHosts,
            eventRequestSeen,
            posthogRequests: [...posthogRequests].sort(),
            localStorageKeys,
            cookieNames,
          },
          null,
          2,
        ) + "\n",
      );
      await context.close();

      const usesAnalytics = state === "accept" || state === "withdraw";
      if (usesAnalytics)
        expect(eventRequestSeen, `no event request to ${EVENT_HOST}`).toBe(
          true,
        );
      const allowed = new Set([
        siteHost,
        ...(usesAnalytics ? ANALYTICS_HOSTS : []),
      ]);
      expect(
        sortedHosts.filter((h) => !allowed.has(h)),
        "hosts the privacy page does not name",
      ).toEqual([]);
      // Booking pages (Google Calendar) open only after a click, never on page load.
      expect(sortedHosts.filter((h) => /(^|\.)google[a-z.]*$/.test(h))).toEqual(
        [],
      );
      // Before a choice nothing is stored; after Reject only the choice.
      if (state === "none") {
        expect(localStorageKeys).toEqual([]);
        expect(cookieNames).toEqual([]);
      }
      if (state === "reject") {
        expect(localStorageKeys).toEqual(["pal-analytics-consent"]);
        expect(cookieNames).toEqual([]);
      }
    });
  }
}
