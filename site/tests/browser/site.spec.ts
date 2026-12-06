import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

const { pages } = JSON.parse(
  readFileSync(new URL("../../content/pages.json", import.meta.url), "utf8"),
) as { pages: { id: string; name: string; address: string }[] };

test("the content file lists 16 pages", () => {
  expect(pages).toHaveLength(16);
});

for (const item of pages) {
  test(`${item.address} answers 200 and has one h1`, async ({ page }) => {
    const response = await page.goto(item.address);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(item.name);
  });
}

for (const width of [320, 390, 768, 1280, 1440]) {
  test(`no horizontal overflow at ${width}px on all 16 pages`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const item of pages) {
      await page.goto(item.address);
      const overflow = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
      }));
      expect(
        overflow.scroll,
        `${item.address} at ${width}`,
      ).toBeLessThanOrEqual(overflow.width);
    }
  });
}
