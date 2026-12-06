import { analyticsOff, expect, test } from "./live-target";

// Runs only when the target has analytics off on purpose (production until 2026-12-08, see live-target.ts). It makes the
// "analytics off" state a checked result: no PostHog request, no consent banner, no window.posthog, no cookies and no
// stored consent. On every other target it skips; the analytics specs cover those.

test.beforeEach(() => {
  test.skip(analyticsOff === null, "analytics are on for this target");
});

for (const path of ["/", "/imprint/"]) {
  test(`analytics are off: ${path}`, async ({ page, context }) => {
    const posthogRequests: string[] = [];
    page.on("request", (request) => {
      if (request.url().toLowerCase().includes("posthog"))
        posthogRequests.push(request.url());
    });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    // The banner is lazy-loaded after hydration in an analytics build; give it the same time before calling it absent.
    await page.waitForTimeout(3000);

    expect(posthogRequests).toEqual([]);
    await expect(page.locator("aside.analytics-consent")).toHaveCount(0);
    await expect(
      page.getByRole("complementary", { name: "Optional analytics settings" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Analytics settings" }),
    ).toHaveCount(0);
    expect(
      await page.evaluate(
        () => (window as unknown as { posthog?: unknown }).posthog,
      ),
    ).toBeUndefined();
    expect(await context.cookies()).toEqual([]);
    expect(
      await page.evaluate(() =>
        Object.keys(localStorage).filter((k) => k !== "pal-internal-traffic"),
      ),
    ).toEqual([]);
  });
}
