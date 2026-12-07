import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { type Page, type Request } from "@playwright/test";
import { analyticsOff, expect, live, liveRemote, test } from "./live-target";
import {
  CONSENT_COPY,
  CONSENT_COPY_DE,
  type ConsentCopy,
} from "../../components/analytics-consent-copy";

// German pages (/de/...) show the German consent text (P1-WP-12); the banner and its buttons are found by that text.
const copyFor = (path: string): ConsentCopy =>
  path === "/de/" || path.startsWith("/de/") ? CONSENT_COPY_DE : CONSENT_COPY;

// Consent proof on every page: a request log, not a PostHog receipt. PostHog requests are answered here with a local
// 200, so this test never sends real data. It needs a build with analytics on (NEXT_PUBLIC_PAL_DEPLOYMENT=local, a
// project token and NEXT_PUBLIC_PAL_POSTHOG_HOST set); without the banner every test skips with a clear message.
// Against a live Stage or production host (PAL_SITE_URL) nothing is answered locally: the page talks to the real
// PostHog host of the build, the tests only observe the requests, and live-target.ts marks every context as internal
// test traffic (localStorage pal-internal-traffic=1). The banner is then required, never skipped.

const registry = JSON.parse(
  readFileSync(
    new URL("../../analytics/acquisition-value-registry.json", import.meta.url),
    "utf8",
  ),
) as { route_map: Record<string, string> };
const PAGES = Object.keys(registry.route_map).filter((path) =>
  path.startsWith("/"),
);
const CONFIGURED_HOST = new URL(
  process.env.NEXT_PUBLIC_PAL_POSTHOG_HOST ?? "https://eu.i.posthog.com",
).hostname;
const CHOICE_KEY = "pal-analytics-consent";

// PostHog's own bot filter drops events from automated browsers (headless user agent, navigator.webdriver). The
// filter is not switched off in the site; the test presents an ordinary browser instead.
test.use({
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
});

function isPostHog(url: string): boolean {
  const host = new URL(url).hostname;
  return host === CONFIGURED_HOST || host.endsWith(".posthog.com");
}

// WebKit (Playwright) lists a sendBeacon request but exposes no body for it (postDataBuffer() is null, also in a route
// handler). The site sends the click events of links that leave the page by sendBeacon, so watch() also records the
// beacon bodies inside the page. eventsOf() reads them next to the request bodies.
const beaconBodies = new WeakMap<Request[], string[]>();

async function watch(page: Page): Promise<Request[]> {
  const seen: Request[] = [];
  const beacons: string[] = [];
  beaconBodies.set(seen, beacons);
  await page.exposeFunction("__palBeaconBody", (text: string) => {
    beacons.push(text);
  });
  await page.addInitScript(() => {
    Object.defineProperty(Object.getPrototypeOf(navigator), "webdriver", {
      get: () => false,
    });
    const send = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, data) => {
      const sent = send(url, data);
      const report = (window as unknown as Record<string, unknown>)
        .__palBeaconBody as ((text: string) => void) | undefined;
      if (sent && report && data != null)
        void (
          data instanceof Blob ? data.text() : Promise.resolve(String(data))
        ).then(report);
      return sent;
    };
  });
  if (!liveRemote)
    await page.route(
      (url) => isPostHog(url.href),
      (route) =>
        route.fulfill({
          status: 200,
          contentType: "application/json",
          body: "{}",
        }),
    );
  page.on("request", (request) => {
    if (isPostHog(request.url())) seen.push(request);
  });
  return seen;
}

test.beforeEach(() => {
  test.skip(
    analyticsOff !== null,
    `analytics off on this target: ${analyticsOff}`,
  );
});

async function banner(page: Page, copy: ConsentCopy = CONSENT_COPY) {
  // The banner is lazy-loaded after hydration. With the analytics variables set for this run it must appear; without
  // them every test skips, so a missing banner in an analytics build is a failure, never a silent skip.
  test.skip(
    !liveRemote && !process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN,
    "analytics build required (NEXT_PUBLIC_PAL_* variables)",
  );
  const panel = page.getByRole("complementary", { name: copy.region });
  await panel.waitFor({ state: "visible", timeout: 15000 });
  return panel;
}

for (const path of PAGES) {
  test(`no PostHog request before a choice or after Reject, and a capture after Accept: ${path}`, async ({
    browser,
  }) => {
    const copy = copyFor(path);
    // Before a choice, and after Reject.
    const rejecting = await browser.newContext();
    const rejectPage = await rejecting.newPage();
    const rejectSeen = await watch(rejectPage);
    await rejectPage.goto(path);
    const panel = await banner(rejectPage, copy);
    await expect(panel).toBeVisible();
    await rejectPage.waitForTimeout(1500);
    expect(rejectSeen.map((r) => r.url())).toEqual([]);
    await panel.getByRole("button", { name: copy.reject }).click();
    await expect(panel).toBeHidden();
    await rejectPage.waitForTimeout(1500);
    expect(rejectSeen.map((r) => r.url())).toEqual([]);
    await rejectPage.reload();
    await rejectPage.waitForTimeout(1500);
    expect(rejectSeen.map((r) => r.url())).toEqual([]);
    const stored = await rejectPage.evaluate(
      (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
      CHOICE_KEY,
    );
    expect(stored.choice).toBe("rejected");
    await rejecting.close();

    // After Accept.
    const accepting = await browser.newContext();
    const acceptPage = await accepting.newPage();
    const acceptSeen = await watch(acceptPage);
    await acceptPage.goto(path);
    const acceptPanel = await banner(acceptPage, copy);
    await expect(acceptPanel).toBeVisible();
    expect(acceptSeen.map((r) => r.url())).toEqual([]);
    const capture = acceptPage.waitForRequest(
      (request) => isPostHog(request.url()) && request.method() === "POST",
      { timeout: 15000 },
    );
    await acceptPanel.getByRole("button", { name: copy.accept }).click();
    await capture;
    await expect(acceptPanel).toBeHidden();
    expect(acceptSeen.length).toBeGreaterThan(0);
    const choice = await acceptPage.evaluate(
      (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
      CHOICE_KEY,
    );
    expect(choice.choice).toBe("accepted");
    expect(Date.parse(choice.expires_at) - Date.parse(choice.decided_at)).toBe(
      180 * 24 * 60 * 60 * 1000,
    );
    await accepting.close();
  });
}

// Event-level proof on the home page. Bodies are decoded from the requests the page sends; the local build sets
// disable_compression, so the body is JSON (or a base64 "data=" form); a gzip body is decoded as a fallback.
type CapturedEvent = {
  event: string;
  properties: Record<string, unknown>;
};

function decodeBody(buffer: Buffer | null): unknown {
  if (!buffer || buffer.length === 0) return null;
  let bytes: Buffer = buffer;
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = gunzipSync(bytes);
  let text = bytes.toString("utf8").trim();
  if (text.startsWith("data=")) {
    const raw = decodeURIComponent(text.slice(5).split("&")[0]);
    text = Buffer.from(raw, "base64").toString("utf8");
    if (!text.trim().startsWith("{") && !text.trim().startsWith("["))
      text = decodeURIComponent(raw);
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function eventsOf(requests: Request[]): CapturedEvent[] {
  const out: CapturedEvent[] = [];
  const buffers = [
    ...requests
      .filter((request) => !new URL(request.url()).pathname.startsWith("/s/"))
      .map((request) => request.postDataBuffer()),
    ...(beaconBodies.get(requests) ?? []).map((text) => Buffer.from(text)),
  ];
  for (const buffer of buffers) {
    const body = decodeBody(buffer);
    const list = Array.isArray(body)
      ? body
      : body && typeof body === "object" && "batch" in body
        ? ((body as { batch: unknown[] }).batch ?? [])
        : body
          ? [body]
          : [];
    for (const item of list) {
      const entry = item as Partial<CapturedEvent>;
      if (typeof entry.event === "string" && entry.properties)
        out.push({ event: entry.event, properties: entry.properties });
    }
  }
  return out;
}

async function acceptHome(page: Page) {
  await page.goto("/");
  const panel = await banner(page);
  await panel.getByRole("button", { name: "Accept analytics" }).click();
  await expect(panel).toBeHidden();
}

async function waitForEvent(
  seen: Request[],
  name: string,
  predicate: (event: CapturedEvent) => boolean = () => true,
): Promise<CapturedEvent> {
  let found: CapturedEvent | undefined;
  await expect
    .poll(
      () => {
        found = eventsOf(seen).find((e) => e.event === name && predicate(e));
        return found !== undefined;
      },
      { message: `no ${name} event captured`, timeout: 15000 },
    )
    .toBe(true);
  return found as CapturedEvent;
}

test("Accept persists across a reload: no banner, capture without a new click: /", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const seen = await watch(page);
  await acceptHome(page);
  await waitForEvent(seen, "$pageview");
  const before = seen.length;
  const capture = page.waitForRequest(
    (request) => isPostHog(request.url()) && request.method() === "POST",
    { timeout: 15000 },
  );
  await page.reload();
  await capture;
  await expect(
    page.getByRole("complementary", { name: "Optional analytics settings" }),
  ).toHaveCount(0);
  expect(seen.length).toBeGreaterThan(before);
  await waitForEvent(seen, "$pageview");
  await context.close();
});

test("event bodies carry only the allowed properties: /", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const seen = await watch(page);
  await acceptHome(page);

  const pageview = await waitForEvent(seen, "$pageview");
  expect(pageview.properties.route_key).toBe("home");
  expect(pageview.properties.deployment).toBe(
    live?.kind === "staging" || live?.kind === "production"
      ? live.kind
      : "local",
  );

  await page.evaluate(() =>
    window.dispatchEvent(
      new CustomEvent("pal:video-play", {
        detail: { film: "home-film", page: "/" },
      }),
    ),
  );
  const video = await waitForEvent(seen, "demo_video_opened");
  expect(video.properties.film).toBe("home-film");
  expect(video.properties).not.toHaveProperty("page");

  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<a id="t-book" data-booking="test" data-placement="hero" href="#x">book</a>' +
        '<a id="t-ask" data-ask-ai="claude" data-placement="faq" href="#y">ask</a>' +
        '<a id="t-cta" data-cta="challenges" href="#z">cta</a>',
    );
    for (const id of ["t-book", "t-ask", "t-cta"])
      document
        .getElementById(id)
        ?.addEventListener("click", (e) => e.preventDefault());
  });
  await page.locator("#t-book").click();
  const booking = await waitForEvent(seen, "booking_link_opened");
  expect(booking.properties.placement).toBe("hero");
  expect(booking.properties).not.toHaveProperty("area");

  await page.locator("#t-ask").click();
  const ask = await waitForEvent(seen, "ask_ai_prompt_opened");
  expect(ask.properties.assistant).toBe("claude");
  expect(ask.properties.placement).toBe("faq");

  await page.locator("#t-cta").click();
  const cta = await waitForEvent(seen, "landing_cta_clicked");
  expect(cta.properties.destination).toBe("challenges");
  expect(cta.properties.placement).toBe("section");

  const events = eventsOf(seen);
  expect(events.length).toBeGreaterThanOrEqual(5);
  for (const event of events) {
    expect(event.properties, event.event).not.toHaveProperty("$ip");
    // The sanitizer sends "" for $referrer (no registered referrer host), never a real URL.
    expect(event.properties.$referrer ?? "", event.event).toBe("");
    // Live runs are marked as internal test traffic, so a person profile and the one allowed $set are expected.
    if (liveRemote) {
      expect(event.properties.$set ?? {}, event.event).toEqual(
        event.properties.$set === undefined
          ? {}
          : { $internal_or_test_user: true },
      );
      expect(event.properties.$process_person_profile, event.event).toBe(true);
    } else {
      expect(event.properties, event.event).not.toHaveProperty("$set");
      expect(event.properties.$process_person_profile, event.event).toBe(false);
    }
  }
  await context.close();
});

test("internal traffic: the pageview carries the marker: /", async ({
  browser,
}) => {
  const context = await browser.newContext();
  await context.addInitScript(() =>
    localStorage.setItem("pal-internal-traffic", "1"),
  );
  const page = await context.newPage();
  const seen = await watch(page);
  await acceptHome(page);
  const pageview = await waitForEvent(seen, "$pageview");
  expect(pageview.properties.$process_person_profile).toBe(true);
  expect(pageview.properties.$set).toEqual({ $internal_or_test_user: true });
  await context.close();
});

test("withdrawal from the footer settings stops all requests: /", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const seen = await watch(page);
  await acceptHome(page);
  await waitForEvent(seen, "$pageview");
  const settings = page.getByRole("button", { name: "Analytics settings" });
  test.skip(
    (await settings.count()) === 0,
    "footer settings button not on the page yet",
  );
  await settings.click();
  const panel = page.getByRole("complementary", { name: CONSENT_COPY.region });
  await panel.waitFor({ state: "visible", timeout: 15000 });
  await panel.getByRole("button", { name: "Reject analytics" }).click();
  await expect(panel).toBeHidden();
  await page.waitForTimeout(1500);
  const after = seen.length;
  await page.goto("/about/");
  await page.waitForTimeout(2500);
  expect(seen.slice(after).map((r) => r.url())).toEqual([]);
  const stored = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    CHOICE_KEY,
  );
  expect(stored.choice).toBe("withdrawn");
  // Withdrawal leaves no PostHog cookie and no PostHog local-storage entry; only the site's own choice stays.
  const phCookies = (await context.cookies())
    .map((c) => c.name)
    .filter((name) => name.startsWith("ph_"));
  expect(phCookies).toEqual([]);
  const phStorage = await page.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.startsWith("ph_")),
  );
  expect(phStorage).toEqual([]);
  await context.close();
});
