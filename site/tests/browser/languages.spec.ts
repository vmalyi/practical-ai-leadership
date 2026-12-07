import { readFileSync } from "node:fs";
import { type Page } from "@playwright/test";
import { expect, test } from "./live-target";

// P1-WP-12: the German pages, the EN | DE switch and the browser-language redirect with the remembered English
// choice. The suite runs with an English locale (playwright.config.ts); the German cases set de-DE.

const { pages } = JSON.parse(
  readFileSync(new URL("../../content/pages.json", import.meta.url), "utf8"),
) as { pages: { id: string; address: string; addressDe: string }[] };

const byId = (id: string) => pages.find((page) => page.id === id)!;
const win = byId("win-clients-agencies");

test("the content file pairs 16 English and German addresses", () => {
  expect(pages).toHaveLength(16);
  expect(new Set(pages.map((page) => page.addressDe)).size).toBe(16);
});

for (const item of pages) {
  test(`${item.addressDe} answers 200 in German with one h1`, async ({
    page,
  }) => {
    const response = await page.goto(item.addressDe);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/\S/);
  });
}

async function closeConsentBanner(page: Page) {
  const panel = page.getByRole("complementary", {
    name: "Optional analytics settings",
  });
  try {
    await panel.waitFor({ state: "visible", timeout: 3000 });
  } catch {
    return; // no banner on this target (analytics off)
  }
  await panel.getByRole("button", { name: "Reject analytics" }).click();
  await expect(panel).toBeHidden();
}

test("an English browser stays on English pages and the DE switch leads to the paired German slug", async ({
  page,
  isMobile,
}) => {
  await page.goto(win.address);
  await expect(page).toHaveURL(new RegExp(`${win.address}$`));
  // On a live host with analytics the consent banner covers the lower part of a phone screen (and the open menu)
  // until the visitor chooses; choose first, as a visitor would.
  await closeConsentBanner(page);
  if (isMobile) await page.locator(".menu-btn").click();
  const scope = isMobile
    ? page.locator("#mobile-menu-panel")
    : page.locator(".pal-nav");
  await scope.getByRole("link", { name: "DE", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${win.addressDe}$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  if (isMobile) await page.locator(".menu-btn").click();
  await scope.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${win.address}\\?lang=en$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test.describe("a German browser", () => {
  test.use({ locale: "de-DE" });

  test("goes from an English page to its German page, keeping link tags and the hash", async ({
    page,
  }) => {
    await page.goto(`${win.address}?utm_source=linkedin#faq-title`);
    await expect(page).toHaveURL(
      new RegExp(`${win.addressDe}\\?utm_source=linkedin#faq-title$`),
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
  });

  test("keeps the referring site as ?from= and the page removes it from the address", async ({
    page,
  }) => {
    await page.goto(byId("about").address, {
      referer: "https://www.linkedin.com/feed/",
    });
    await expect(page).toHaveURL(new RegExp(`${byId("about").addressDe}$`));
  });

  test("stays on English pages for the visit after choosing EN, until a German page opens", async ({
    page,
  }) => {
    await page.goto(`${byId("about").address}?lang=en`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.goto(byId("challenges").address);
    await expect(page).toHaveURL(new RegExp(`${byId("challenges").address}$`));
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    // Opening a German page ends the English choice.
    await page.goto(byId("privacy").addressDe);
    await page.goto(byId("challenges").address);
    await expect(page).toHaveURL(
      new RegExp(`${byId("challenges").addressDe}$`),
    );
  });
});

test("the old /de/imprint/ address leads to the German imprint", async ({
  page,
}) => {
  await page.goto("/de/imprint/");
  await expect(page).toHaveURL(/\/de\/impressum\/$/);
});
