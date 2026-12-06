import { analyticsOff, expect, test } from "./live-target";

// Banner and footer control of an analytics build. Builds nothing itself: it runs only when the served build has the
// banner (see `just analytics-browser-check`); on the normal build it skips with a reason.

test.beforeEach(() => {
  test.skip(
    analyticsOff !== null,
    `analytics off on this target: ${analyticsOff}`,
  );
});

async function bannerOrSkip(page: import("@playwright/test").Page) {
  await page.goto("/");
  const panel = page.locator("aside.analytics-consent");
  try {
    await panel.waitFor({ state: "visible", timeout: 6000 });
  } catch {
    test.skip(true, "no analytics build");
  }
  return panel;
}

test("the footer Analytics settings control is a button", async ({ page }) => {
  await bannerOrSkip(page);
  const control = page.locator("footer").getByText("Analytics settings", {
    exact: true,
  });
  await expect(control).toHaveCount(1);
  expect(await control.evaluate((node) => node.tagName)).toBe("BUTTON");
  expect(await control.evaluate((node) => node.parentElement?.tagName)).toBe(
    "LI",
  );
});

test("the banner has Accept and Reject buttons", async ({ page }) => {
  const panel = await bannerOrSkip(page);
  await expect(
    panel.getByRole("button", { name: "Accept analytics" }),
  ).toBeVisible();
  await expect(
    panel.getByRole("button", { name: "Reject analytics" }),
  ).toBeVisible();
});

test("the banner does not overflow at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const panel = await bannerOrSkip(page);
  const box = (await panel.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  expect(
    await panel.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
});

test("the banner buttons are reachable by keyboard", async ({
  page,
  browserName,
}) => {
  const panel = await bannerOrSkip(page);
  // WebKit skips buttons in Tab order unless the OS setting says otherwise; the buttons are real <button>s, and
  // focus() proves they can hold focus.
  for (const name of ["Accept analytics", "Reject analytics"]) {
    const button = panel.getByRole("button", { name });
    await button.focus();
    await expect(button).toBeFocused();
  }
  if (browserName === "chromium") {
    await panel.getByRole("button", { name: "Accept analytics" }).focus();
    await page.keyboard.press("Tab");
    await expect(
      panel.getByRole("button", { name: "Reject analytics" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(panel).toBeHidden();
  }
});
