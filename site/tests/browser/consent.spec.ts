import { readFileSync } from "node:fs";
import { expect, test, type Page, type Request } from "@playwright/test";

// Consent proof on every page: a request log, not a PostHog receipt. PostHog requests are answered here with a local
// 200, so this test never sends real data. It needs a build with analytics on (NEXT_PUBLIC_PAL_DEPLOYMENT=local, a
// project token and NEXT_PUBLIC_PAL_POSTHOG_HOST set); without the banner every test skips with a clear message.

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

async function watch(page: Page): Promise<Request[]> {
  const seen: Request[] = [];
  await page.addInitScript(() => {
    Object.defineProperty(Object.getPrototypeOf(navigator), "webdriver", {
      get: () => false,
    });
  });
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

async function banner(page: Page) {
  // The banner is lazy-loaded after hydration. With the analytics variables set for this run it must appear; without
  // them every test skips, so a missing banner in an analytics build is a failure, never a silent skip.
  test.skip(
    !process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN,
    "analytics build required (NEXT_PUBLIC_PAL_* variables)",
  );
  const panel = page.getByRole("complementary", {
    name: "Optional analytics settings",
  });
  await panel.waitFor({ state: "visible", timeout: 15000 });
  return panel;
}

for (const path of PAGES) {
  test(`no PostHog request before a choice or after Reject, and a capture after Accept: ${path}`, async ({
    browser,
  }) => {
    // Before a choice, and after Reject.
    const rejecting = await browser.newContext();
    const rejectPage = await rejecting.newPage();
    const rejectSeen = await watch(rejectPage);
    await rejectPage.goto(path);
    const panel = await banner(rejectPage);
    await expect(panel).toBeVisible();
    await rejectPage.waitForTimeout(1500);
    expect(rejectSeen.map((r) => r.url())).toEqual([]);
    await panel.getByRole("button", { name: "Reject analytics" }).click();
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
    const acceptPanel = await banner(acceptPage);
    await expect(acceptPanel).toBeVisible();
    expect(acceptSeen.map((r) => r.url())).toEqual([]);
    const capture = acceptPage.waitForRequest(
      (request) => isPostHog(request.url()) && request.method() === "POST",
      { timeout: 15000 },
    );
    await acceptPanel.getByRole("button", { name: "Accept analytics" }).click();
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
