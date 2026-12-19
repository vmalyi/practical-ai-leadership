import { type Page } from "@playwright/test";
import { expect, test } from "./live-target";

// P1-WP-17: the copyright year in the footer and in the imprint text follows the visitor's current year, with no new
// deploy. The browser clock is set some years ahead of today; the year the HTML was built with is read from the
// server's answer, so no year is pinned here and the spec runs the same on a local build, Stage and production.

const FUTURE = new Date().getFullYear() + 5;
const SPAN = /© <span data-copyright-year="">(\d{4})<\/span>/;

const CASES = [
  { locale: "en", home: "/", imprint: "/imprint/" },
  { locale: "de", home: "/de/", imprint: "/de/impressum/" },
] as const;

async function closeConsentBanner(page: Page) {
  const button = page.locator('[data-analytics-control="analytics_reject"]');
  try {
    await button.first().waitFor({ state: "visible", timeout: 3000 });
  } catch {
    return; // no banner on this target (analytics off)
  }
  await button.first().click();
}

const footerYear = (page: Page) =>
  page.locator(".site-footer [data-copyright-year]");
const legalYear = (page: Page) =>
  page.locator(".legal-sec [data-copyright-year]");

for (const item of CASES) {
  test(`${item.locale}: footer and imprint show the visitor's year after a direct load`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(FUTURE, 0, 1, 12));
    const response = await page.goto(item.imprint);
    expect(response?.status()).toBe(200);
    expect(await response!.text()).toMatch(SPAN);
    await expect(footerYear(page)).toHaveText(String(FUTURE));
    await expect(legalYear(page)).toHaveText(String(FUTURE));
  });

  test(`${item.locale}: the imprint text shows the visitor's year after a click on the footer link`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(FUTURE, 0, 1, 12));
    await page.goto(item.home);
    await closeConsentBanner(page);
    await expect(footerYear(page)).toHaveText(String(FUTURE));
    await page.locator(`.site-footer a.fl[href="${item.imprint}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${item.imprint}$`));
    await expect(legalYear(page)).toHaveText(String(FUTURE));
    await expect(footerYear(page)).toHaveText(String(FUTURE));
  });

  test(`${item.locale}: a clock set in the past keeps the build year`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(2001, 0, 1, 12));
    const response = await page.goto(item.imprint);
    const built = SPAN.exec(await response!.text())?.[1];
    expect(built).toMatch(/^\d{4}$/);
    await expect(footerYear(page)).toHaveText(built!);
    await expect(legalYear(page)).toHaveText(built!);
  });
}
